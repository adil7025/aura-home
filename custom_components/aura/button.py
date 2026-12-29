"""Buttons for the remote's actions that have no state."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import CONF_ALL_OFF, CONF_LIGHT_COLOUR, CONF_LIGHT_TOGGLE
from .entity import AuraConfigEntry, AuraEntity
from .remote import async_press

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AuraConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add a button for each chosen action."""
    options = entry.runtime_data.options
    if options.get(CONF_LIGHT_TOGGLE) and options.get(CONF_LIGHT_COLOUR):
        async_add_entities([AuraColourButton(entry)])
    if options.get(CONF_ALL_OFF):
        async_add_entities([AuraAllOffButton(entry)])


class AuraColourButton(AuraEntity, ButtonEntity):
    """Go to the light's next colour."""

    def __init__(self, entry: AuraConfigEntry) -> None:
        """Remember the entry, to find the light."""
        super().__init__(entry, "change_colour")
        self._entry = entry

    async def async_press(self) -> None:
        """Press the button."""
        if light := self._entry.runtime_data.light:
            await light.async_next_colour()


class AuraAllOffButton(AuraEntity, ButtonEntity):
    """Turn off the remote-controlled fan and light together."""

    def __init__(self, entry: AuraConfigEntry) -> None:
        """Remember the entry, to update the fan and the light."""
        super().__init__(entry, "all_off")
        self._entry = entry

    async def async_press(self) -> None:
        """Press the button."""
        data = self._entry.runtime_data
        await async_press(self.hass, data.options[CONF_ALL_OFF])
        if data.light:
            await data.light.async_correct_state(False)
        if data.fan:
            data.fan.mark_off()
