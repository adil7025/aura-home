"""Shared parts of Aura's entities."""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import DOMAIN, VERSION

if TYPE_CHECKING:
    from .fan import AuraFan
    from .light import AuraLight


@dataclass
class AuraData:
    """What Aura keeps in memory while it runs."""

    options: dict[str, Any]
    light: AuraLight | None = None
    fan: AuraFan | None = None


type AuraConfigEntry = ConfigEntry[AuraData]


class AuraEntity(Entity):
    """An entity that belongs to the Aura service."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry: AuraConfigEntry, key: str) -> None:
        """Set the identity of the entity."""
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Aura",
            manufacturer="Aura",
            sw_version=VERSION,
            entry_type=DeviceEntryType.SERVICE,
        )
