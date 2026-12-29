"""Set Aura up from Home Assistant's screens, and change it later."""

from __future__ import annotations

import re
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.selector import (
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    TextSelector,
)

from .const import (
    CONF_ALL_OFF,
    CONF_FAN_HIGH,
    CONF_FAN_MEDIUM,
    CONF_FAN_OFF,
    CONF_FAN_ON,
    CONF_FAN_SWING,
    CONF_LIGHT_COLOUR,
    CONF_LIGHT_DOWN,
    CONF_LIGHT_STEPS,
    CONF_LIGHT_TOGGLE,
    CONF_LIGHT_UP,
    CONF_LIGHTS,
    CONF_NAMES,
    DEFAULT_STEPS,
    DOMAIN,
)

SCENE = EntitySelector(EntitySelectorConfig(domain="scene"))
LIGHT_KEYS = [CONF_LIGHT_TOGGLE, CONF_LIGHT_UP, CONF_LIGHT_DOWN, CONF_LIGHT_COLOUR]
FAN_KEYS = [
    CONF_FAN_ON,
    CONF_FAN_OFF,
    CONF_FAN_MEDIUM,
    CONF_FAN_HIGH,
    CONF_FAN_SWING,
    CONF_ALL_OFF,
]
# Usual names of remote buttons, to fill in the form in advance.
GUESSES = {
    CONF_LIGHT_TOGGLE: r"light (on.*off|toggle|power)",
    CONF_LIGHT_UP: r"bright(ness)? ?(\+|up)|brighter",
    CONF_LIGHT_DOWN: r"bright(ness)? ?(-|down)|dimmer",
    CONF_LIGHT_COLOUR: r"colou?r",
    CONF_FAN_ON: r"fan on$",
    CONF_FAN_OFF: r"fan off$",
    CONF_FAN_MEDIUM: r"speed mid|medium",
    CONF_FAN_HIGH: r"speed hi|high",
    CONF_FAN_SWING: r"oscillat|swing",
    CONF_ALL_OFF: r"all off",
}


def _guess(hass: HomeAssistant, keys: list[str]) -> dict[str, Any]:
    """Match scene names to the remote's buttons."""
    scenes = [(s.entity_id, s.name) for s in hass.states.async_all("scene")]
    return {
        key: found
        for key in keys
        if (
            found := next(
                (i for i, name in scenes if re.search(GUESSES[key], name, re.I)), None
            )
        )
    }


def _suggest_names(hass: HomeAssistant, lights: list[str]) -> dict[str, str]:
    """Name lights after their device, because "Channel 1 Switch" says little."""
    entities, devices = er.async_get(hass), dr.async_get(hass)
    bases: dict[str, str] = {}
    for light in lights:
        entity = entities.async_get(light)
        device = devices.async_get(entity.device_id) if entity and entity.device_id else None
        name = (device.name_by_user or device.name) if device else None
        # Each channel of a wall switch can be a device of its own.
        if device and device.via_device_id and (via := devices.async_get(device.via_device_id)):
            name = via.name_by_user or via.name or name
        if not name:
            name = state.name if (state := hass.states.get(light)) else light
        bases[light] = name.strip()
    result: dict[str, str] = {}
    for light, base in bases.items():
        twins = [other for other in lights if bases[other] == base]
        result[light] = f"{base} {twins.index(light) + 1}" if len(twins) > 1 else base
    return result


class _Steps:
    """The questions, shared by first set-up and later changes."""

    hass: HomeAssistant
    _values: dict[str, Any]
    _new: bool

    def _form(self, step: str, fields: dict[Any, Any], suggested: dict[str, Any]) -> Any:
        return self.async_show_form(  # type: ignore[attr-defined]
            step_id=step,
            data_schema=self.add_suggested_values_to_schema(  # type: ignore[attr-defined]
                vol.Schema(fields), suggested
            ),
        )

    def _suggested(self, keys: list[str]) -> dict[str, Any]:
        return _guess(self.hass, keys) if self._new else self._values

    def _keep(self, keys: list[str], user_input: dict[str, Any]) -> None:
        for key in keys:
            self._values.pop(key, None)
        self._values.update(user_input)

    async def async_step_light(self, user_input: dict[str, Any] | None = None) -> Any:
        """Ask for the scenes of the remote-controlled light."""
        keys = [*LIGHT_KEYS, CONF_LIGHT_STEPS]
        if user_input is not None:
            self._keep(keys, user_input)
            return await self.async_step_fan()
        fields: dict[Any, Any] = {vol.Optional(key): SCENE for key in LIGHT_KEYS}
        fields[vol.Required(CONF_LIGHT_STEPS, default=DEFAULT_STEPS)] = vol.All(
            NumberSelector(
                NumberSelectorConfig(min=2, max=100, step=1, mode=NumberSelectorMode.BOX)
            ),
            vol.Coerce(int),
        )
        return self._form("light", fields, self._suggested(LIGHT_KEYS))

    async def async_step_fan(self, user_input: dict[str, Any] | None = None) -> Any:
        """Ask for the scenes of the remote-controlled fan."""
        if user_input is not None:
            self._keep(FAN_KEYS, user_input)
            return await self.async_step_lights()
        return self._form(
            "fan", {vol.Optional(key): SCENE for key in FAN_KEYS}, self._suggested(FAN_KEYS)
        )

    async def async_step_lights(self, user_input: dict[str, Any] | None = None) -> Any:
        """Ask which other lights to show."""
        if user_input is not None:
            self._values[CONF_LIGHTS] = user_input.get(CONF_LIGHTS, [])
            if self._values[CONF_LIGHTS]:
                return await self.async_step_names()
            return await self.async_step_names({})
        # Aura's own light is always shown, so leave it out.
        own = [
            item.entity_id
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            for item in er.async_entries_for_config_entry(
                er.async_get(self.hass), entry.entry_id
            )
        ]
        picker = EntitySelector(
            EntitySelectorConfig(
                domain=["light", "switch"], multiple=True, exclude_entities=own
            )
        )
        return self._form("lights", {vol.Optional(CONF_LIGHTS): picker}, self._values)

    async def async_step_names(self, user_input: dict[str, Any] | None = None) -> Any:
        """Ask what to call each light."""
        lights: list[str] = self._values[CONF_LIGHTS]
        if user_input is not None:
            self._values[CONF_NAMES] = {
                light: name.strip() for light, name in user_input.items() if name.strip()
            }
            return self.async_create_entry(  # type: ignore[attr-defined]
                title="Aura" if self._new else "",
                data={} if self._new else self._values,
                **({"options": self._values} if self._new else {}),
            )
        names = _suggest_names(self.hass, lights) | {
            light: name
            for light, name in self._values.get(CONF_NAMES, {}).items()
            if light in lights
        }
        return self._form("names", {vol.Optional(i): TextSelector() for i in lights}, names)


class AuraConfigFlow(_Steps, ConfigFlow, domain=DOMAIN):
    """First set-up."""

    VERSION = 1

    def __init__(self) -> None:
        """Start empty."""
        self._values = {}
        self._new = True

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Begin with the light."""
        return await self.async_step_light()

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> AuraOptionsFlow:
        """Offer the same questions later."""
        return AuraOptionsFlow(config_entry)


class AuraOptionsFlow(_Steps, OptionsFlowWithReload):
    """Later changes."""

    def __init__(self, config_entry: ConfigEntry) -> None:
        """Start with the current answers."""
        self._values = dict(config_entry.options)
        self._new = False

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Begin with the light."""
        return await self.async_step_light()
