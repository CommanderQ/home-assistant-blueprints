# Apply a Tuya light scene

Home Assistant script blueprint for [LocalTuya](https://github.com/xZetsubou/hass-localtuya) (xZetsubou fork). It composes a Tuya `scene_data_v2` hex string from colors and behavior, then sends that scene to one or more lights on the local network.

## What it provides

- A script you create once from the blueprint, with **bulb type** and **scene number** fixed for that script
- A run form for lights, scene behavior (static / jump / gradient), timing, brightness, and up to four colors
- LAN delivery through three `localtuya.set_dp` calls: switch on, work mode `scene`, then the scene string

It does not talk to the Tuya cloud for control. Cloud credentials in LocalTuya are unrelated to this script’s runtime path.

## How to use it

1. Import the blueprint into Home Assistant (Scripts → Blueprints), or copy `apply-tuya-light-scene.yaml` into `config/blueprints/script/`.
2. Create a script from the blueprint.
3. Set **Bulb type** for the lights that script will control (see below). Leave **Scene number** at `4` unless you have a reason to change it.
4. Run the script. Pick light entities (or areas / labels / groups that resolve to lights), behavior, and colors. Leave unused color pickers empty.

Use a separate script instance for each bulb type if your house has both layouts.

## How it works

Tuya color bulbs accept a scene as a hex string on the scene datapoint. Each color step is 13 bytes (26 hex characters): hold time, fade time, mode, hue, saturation, value, white brightness, and color temperature. The script builds that string from the run form, resolves each selected light to its LocalTuya device id, and writes:

1. Switch datapoint → `true`
2. Work-mode datapoint → `scene`
3. Scene datapoint → the composed hex string

Those writes are separate on purpose. A single combined `set_dp` map can look successful in a script trace while the bulb ignores it; split writes match the pattern that works with LocalTuya in practice.

Hold and fade use Tuya’s own 0–100 scale, not seconds. Larger values hold longer or fade more slowly; the bulb firmware decides the real timing.

This blueprint encodes modern `scene_data_v2` hex only. It does not build the older short `scene_data` string or BLE base64 scene payloads.

## Bulb type (datapoint layout)

LocalTuya stores each light’s switch, work-mode, and scene datapoint numbers in that light’s configuration. A blueprint cannot read those numbers automatically, so you choose a layout when creating the script:

| Bulb type | Switch | Work mode | Scene | Notes |
| --- | --- | --- | --- | --- |
| **Type B** (default) | 20 | 21 | 25 | TinyTuya type B / LocalTuya sample bulb. Safer general default. |
| **Type A** | 1 | 2 | 6 | Low-numbered layout used by many sub-device lights. |

To confirm a light’s layout, open it in LocalTuya (or download device diagnostics) and check the light entity’s `id`, `color_mode`, and `scene` fields.

Wrong Type B on a Type A bulb usually does nothing. Wrong Type A on a Type B bulb is more likely to touch real low-numbered datapoints on some firmwares, which is why Type B is the published default.

## Tested hardware

Verified with **Tru-Scapes A6000C Hardscape Light RGBCW** (`TS-A6000C`), product name `A6000C Hardscape Light RGBCW`, on LocalTuya as a protocol 3.4 sub-device. Those lights use **Type A** (switch `1`, work mode `2`, scene `6`).
