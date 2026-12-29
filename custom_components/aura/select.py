"""The living mode of the home."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import MODES
from .entity import AuraConfigEntry, AuraEntity

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AuraConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the living mode."""
    async_add_entities([AuraMode(entry)])


class AuraMode(AuraEntity, SelectEntity, RestoreEntity):
    """Remembers the mode. Automations can react to it; it switches nothing itself."""

    _attr_options = MODES
    _attr_current_option = MODES[0]

    def __init__(self, entry: AuraConfigEntry) -> None:
        """Set the identity."""
        super().__init__(entry, "living_mode")

    async def async_added_to_hass(self) -> None:
        """Pick up the last mode."""
        await super().async_added_to_hass()
        if (state := await self.async_get_last_state()) and state.state in MODES:
            self._attr_current_option = state.state

    async def async_select_option(self, option: str) -> None:
        """Change the mode."""
        self._attr_current_option = option
        self.async_write_ha_state()
