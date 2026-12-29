"""Aura: one calm screen and a few ready-made controls for the home."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.light import DOMAIN as LIGHT_DOMAIN
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv, entity_registry as er, service
from homeassistant.helpers.typing import ConfigType

from .const import CONF_LIGHTS, CONF_NAMES, DOMAIN, PLATFORMS, VERSION
from .entity import AuraConfigEntry, AuraData

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
STATIC_URL = "/aura_static"
PANEL_URL = "aura"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up what Aura needs once, however often it is reloaded."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(Path(__file__).parent / "frontend"), False)]
    )
    websocket_api.async_register_command(hass, ws_config)
    service.async_register_platform_entity_service(
        hass,
        DOMAIN,
        "correct_state",
        entity_domain=LIGHT_DOMAIN,
        schema={vol.Required("is_on"): cv.boolean},
        func="async_correct_state",
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: AuraConfigEntry) -> bool:
    """Start Aura."""
    entry.runtime_data = AuraData(dict(entry.options))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name="aura-home-panel",
        sidebar_title="Aura",
        sidebar_icon="mdi:home-heart",
        module_url=f"{STATIC_URL}/aura-home-panel.js?v={VERSION}",
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: AuraConfigEntry) -> bool:
    """Stop Aura."""
    if unloaded := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        frontend.async_remove_panel(hass, PANEL_URL)
    return unloaded


@websocket_api.websocket_command({vol.Required("type"): "aura/config"})
@callback
def ws_config(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Tell the Aura screen which entities to show."""
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Aura is not set up")
        return
    entry = entries[0]
    own = {
        item.unique_id.removeprefix(f"{entry.entry_id}_"): item.entity_id
        for item in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
        if not item.disabled and hass.states.get(item.entity_id)
    }
    names: dict[str, str] = entry.options.get(CONF_NAMES, {})
    connection.send_result(
        msg["id"],
        {
            "version": VERSION,
            "own": own,
            "lights": [
                {"entity_id": light, "name": names.get(light)}
                for light in entry.options.get(CONF_LIGHTS, [])
            ],
        },
    )
