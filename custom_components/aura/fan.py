"""A fan that can only be reached through remote-control scenes."""

from __future__ import annotations

from typing import Any

from homeassistant.components.fan import (
    ATTR_OSCILLATING,
    ATTR_PERCENTAGE,
    FanEntity,
    FanEntityFeature,
)
from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.util.percentage import (
    ordered_list_item_to_percentage,
    percentage_to_ordered_list_item,
)

from .const import CONF_FAN_HIGH, CONF_FAN_MEDIUM, CONF_FAN_OFF, CONF_FAN_ON, CONF_FAN_SWING
from .entity import AuraConfigEntry, AuraEntity
from .remote import async_press

PARALLEL_UPDATES = 1


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AuraConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the fan when its on and off scenes were chosen."""
    options = entry.runtime_data.options
    if options.get(CONF_FAN_ON) and options.get(CONF_FAN_OFF):
        entry.runtime_data.fan = AuraFan(entry)
        async_add_entities([entry.runtime_data.fan])


class AuraFan(AuraEntity, FanEntity, RestoreEntity):
    """The remote-controlled fan."""

    _attr_assumed_state = True

    def __init__(self, entry: AuraConfigEntry) -> None:
        """Read the chosen scenes."""
        super().__init__(entry, "fan")
        options = entry.runtime_data.options
        self._on: str = options[CONF_FAN_ON]
        self._off: str = options[CONF_FAN_OFF]
        self._swing: str | None = options.get(CONF_FAN_SWING)
        self._speeds = [
            options[key] for key in (CONF_FAN_MEDIUM, CONF_FAN_HIGH) if options.get(key)
        ]
        self._attr_supported_features = (
            FanEntityFeature.TURN_ON | FanEntityFeature.TURN_OFF
        )
        if self._speeds:
            self._attr_supported_features |= FanEntityFeature.SET_SPEED
            self._attr_speed_count = len(self._speeds)
        if self._swing:
            self._attr_supported_features |= FanEntityFeature.OSCILLATE
            self._attr_oscillating = False
        self._running = False
        self._speed: int | None = None  # None: the fan chose its own speed

    @property
    def is_on(self) -> bool:
        """Return whether the fan runs."""
        return self._running

    @property
    def percentage(self) -> int | None:
        """Return the speed, or None while the fan's own speed is not known."""
        return self._speed if self._running else 0

    async def async_added_to_hass(self) -> None:
        """Pick up where Aura left off."""
        await super().async_added_to_hass()
        if state := await self.async_get_last_state():
            self._running = state.state == STATE_ON
            self._speed = state.attributes.get(ATTR_PERCENTAGE) or None
            if self._swing:
                self._attr_oscillating = bool(state.attributes.get(ATTR_OSCILLATING))

    async def async_turn_on(
        self,
        percentage: int | None = None,
        preset_mode: str | None = None,
        **kwargs: Any,
    ) -> None:
        """Turn on, at a speed when one is given."""
        if percentage == 0:
            await self.async_turn_off()
            return
        if not self._running or percentage is None:
            await async_press(self.hass, self._on)
            self._running = True
            self._speed = None
            self.async_write_ha_state()
        if percentage is not None and self._speeds:
            scene = percentage_to_ordered_list_item(self._speeds, percentage)
            await async_press(self.hass, scene)
            self._speed = ordered_list_item_to_percentage(self._speeds, scene)
            self.async_write_ha_state()

    async def async_set_percentage(self, percentage: int) -> None:
        """Set the speed. Zero turns the fan off."""
        await self.async_turn_on(percentage)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn off."""
        await async_press(self.hass, self._off)
        self.mark_off()

    async def async_oscillate(self, oscillating: bool) -> None:
        """Start or stop the swing. The remote has one button for both."""
        if not self._swing:
            raise HomeAssistantError("No swing scene was chosen for this fan")
        if oscillating != self._attr_oscillating:
            await async_press(self.hass, self._swing)
            self._attr_oscillating = oscillating
            self.async_write_ha_state()

    def mark_off(self) -> None:
        """Note that the fan is off, without pressing anything."""
        self._running = False
        self._speed = None
        self.async_write_ha_state()
