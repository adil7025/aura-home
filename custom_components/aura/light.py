"""A dimmable light that can only be reached through remote-control scenes.

The remote has no feedback: one button switches on and off, and two buttons move
the brightness by one step. Aura remembers the last state and presses the buttons
until the light should match what was asked for.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from homeassistant.components.light import ATTR_BRIGHTNESS, ColorMode, LightEntity
from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import ExtraStoredData, RestoreEntity

from .const import (
    CONF_LIGHT_COLOUR,
    CONF_LIGHT_DOWN,
    CONF_LIGHT_STEPS,
    CONF_LIGHT_TOGGLE,
    CONF_LIGHT_UP,
    DEFAULT_STEPS,
    PRESS_GAP,
    WAKE_GAP,
)
from .entity import AuraConfigEntry, AuraEntity
from .remote import async_press

_LOGGER = logging.getLogger(__name__)
PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AuraConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the light when its on/off scene was chosen."""
    if entry.runtime_data.options.get(CONF_LIGHT_TOGGLE):
        entry.runtime_data.light = AuraLight(entry)
        async_add_entities([entry.runtime_data.light])


class _Stored(ExtraStoredData):
    """The numbers to keep over a restart."""

    def __init__(self, data: dict[str, Any]) -> None:
        self._data = data

    def as_dict(self) -> dict[str, Any]:
        """Return the numbers."""
        return self._data


class AuraLight(AuraEntity, LightEntity, RestoreEntity):
    """The remote-controlled light."""

    _attr_assumed_state = True

    def __init__(self, entry: AuraConfigEntry) -> None:
        """Read the chosen scenes."""
        super().__init__(entry, "dimmable_light")
        options = entry.runtime_data.options
        self._toggle: str = options[CONF_LIGHT_TOGGLE]
        self._up: str | None = options.get(CONF_LIGHT_UP)
        self._down: str | None = options.get(CONF_LIGHT_DOWN)
        self._colour: str | None = options.get(CONF_LIGHT_COLOUR)
        self._steps = max(2, int(options.get(CONF_LIGHT_STEPS, DEFAULT_STEPS)))
        mode = ColorMode.BRIGHTNESS if self._up and self._down else ColorMode.ONOFF
        self._dims = mode is ColorMode.BRIGHTNESS
        self._attr_color_mode = mode
        self._attr_supported_color_modes = {mode}
        self._attr_is_on = False
        self._pct = 50  # the brightness that was asked for, 1 to 100
        self._level = self._goal  # the step the real light should be on
        self._lit = False  # whether the real light should be on by now
        self._extra = 0  # presses past the end, to line up with the real light
        self._colours = 0  # colour changes still to send
        self._worker: asyncio.Task[None] | None = None

    @property
    def _goal(self) -> int:
        """The remote step nearest to the brightness that was asked for."""
        return max(1, round(self._pct * self._steps / 100))

    @property
    def brightness(self) -> int | None:
        """Return the brightness, 1 to 255."""
        return max(1, round(self._pct * 255 / 100)) if self._dims else None

    @property
    def extra_restore_state_data(self) -> ExtraStoredData:
        """Keep the brightness while the light is off, too."""
        return _Stored({"pct": self._pct, "level": self._level, "lit": self._lit})

    async def async_added_to_hass(self) -> None:
        """Pick up where Aura left off."""
        await super().async_added_to_hass()
        if data := await self.async_get_last_extra_data():
            stored = data.as_dict()
            self._pct = min(100, max(1, int(stored.get("pct", 50))))
            self._level = min(self._steps, max(1, int(stored.get("level", 1))))
            self._attr_is_on = self._lit = bool(stored.get("lit"))
        elif state := await self.async_get_last_state():
            self._attr_is_on = self._lit = state.state == STATE_ON

    async def async_will_remove_from_hass(self) -> None:
        """Stop pressing buttons."""
        if self._worker:
            self._worker.cancel()

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn on, or move to a brightness, which also turns the light on."""
        self._extra = 0
        if (value := kwargs.get(ATTR_BRIGHTNESS)) is not None and self._dims:
            self._pct = min(100, max(1, round(value * 100 / 255)))
            if self._pct in (1, 100):
                # At either end, press as often as a full sweep needs. That brings
                # Aura and the light back together if someone used the remote.
                self._extra = self._steps - 1 - abs(self._goal - self._level)
        self._attr_is_on = True
        await self._async_follow()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn off."""
        self._extra = self._colours = 0
        self._attr_is_on = False
        await self._async_follow()

    async def async_next_colour(self) -> None:
        """Go to the next colour, which also turns the light on."""
        self._attr_is_on = True
        self._colours += 1
        await self._async_follow()

    async def async_correct_state(self, is_on: bool) -> None:
        """Tell Aura what the real light is doing, without pressing anything."""
        self._attr_is_on = self._lit = is_on
        self._extra = self._colours = 0
        self.async_write_ha_state()

    async def _async_follow(self) -> None:
        """Show the new state at once and wait for the real light to follow."""
        self.async_write_ha_state()
        if self._worker is None or self._worker.done():
            self._worker = self.hass.async_create_task(
                self._async_work(), f"aura {self.entity_id}"
            )
        await asyncio.shield(self._worker)

    async def _async_work(self) -> None:
        """Press buttons until the light matches. New requests change the course."""
        try:
            while True:
                gap = PRESS_GAP
                if self._lit != self._attr_is_on:
                    await async_press(self.hass, self._toggle)
                    self._lit = not self._lit
                    gap = WAKE_GAP
                elif not self._lit:
                    return
                elif self._colours and self._colour:
                    await async_press(self.hass, self._colour)
                    self._colours = max(0, self._colours - 1)
                elif self._dims and self._level != self._goal:
                    up = self._level < self._goal
                    await async_press(self.hass, self._up if up else self._down)
                    self._level += 1 if up else -1
                elif self._dims and self._extra > 0:
                    top = self._goal == self._steps
                    await async_press(self.hass, self._up if top else self._down)
                    self._extra -= 1
                else:
                    return
                await asyncio.sleep(gap)
        except HomeAssistantError:
            # Go back to what the light really did.
            self._attr_is_on = self._lit
            self._extra = self._colours = 0
            if self._level != self._goal:
                self._pct = round(self._level * 100 / self._steps)
            self.async_write_ha_state()
            raise
        finally:
            # Turned off halfway: remember the brightness that was reached.
            if not self._attr_is_on and self._level != self._goal:
                self._pct = round(self._level * 100 / self._steps)
