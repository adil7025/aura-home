"""Press the buttons of a remote control that Home Assistant only knows as scenes."""

from homeassistant.const import ATTR_ENTITY_ID, SERVICE_TURN_ON, STATE_UNAVAILABLE
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN


async def async_press(hass: HomeAssistant, scene: str) -> None:
    """Run one scene, and fail loudly when it cannot run."""
    state = hass.states.get(scene)
    if state is None or state.state == STATE_UNAVAILABLE:
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="scene_unavailable",
            translation_placeholders={"scene": scene},
        )
    await hass.services.async_call(
        "scene", SERVICE_TURN_ON, {ATTR_ENTITY_ID: scene}, blocking=True
    )
