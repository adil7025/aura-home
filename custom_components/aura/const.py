"""Constants for Aura."""

from homeassistant.const import Platform

DOMAIN = "aura"
VERSION = "0.1.1"
PLATFORMS = [Platform.BUTTON, Platform.FAN, Platform.LIGHT, Platform.SELECT]

# The remote-style light: every value is the entity id of a scene.
CONF_LIGHT_TOGGLE = "light_toggle"
CONF_LIGHT_UP = "light_brighter"
CONF_LIGHT_DOWN = "light_dimmer"
CONF_LIGHT_COLOUR = "light_colour"
CONF_LIGHT_STEPS = "light_steps"
DEFAULT_STEPS = 10

CONF_FAN_ON = "fan_on"
CONF_FAN_OFF = "fan_off"
CONF_FAN_MEDIUM = "fan_medium"
CONF_FAN_HIGH = "fan_high"
CONF_FAN_SWING = "fan_swing"
CONF_ALL_OFF = "all_off"

CONF_LIGHTS = "lights"
CONF_NAMES = "names"

MODES = ["Lux", "Serenity", "Away"]

# Pause between two presses of the remote, and after switching it on, in seconds.
PRESS_GAP = 0.15
WAKE_GAP = 0.55
