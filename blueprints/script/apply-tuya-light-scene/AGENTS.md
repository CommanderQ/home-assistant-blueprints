# Agent notes — apply-tuya-light-scene

- LAN `scene_data_v2` is **hex**. Cloud/device schemas may describe the same field as JSON; do not send JSON on the LAN path.
- Prefer **three separate** `localtuya.set_dp` calls (switch → mode → scene). A single multi-key `value` map can succeed in the HA trace while the bulb ignores it.
- LocalTuya **swallows** failed device writes at debug (`Failed to set values`). A green script trace does not prove the bulb applied the scene.
- Blueprints **cannot** read LocalTuya’s saved `id` / `color_mode` / `scene` DPs, and stock templates do not expose entity `unique_id`. Do not add “auto-detect layout” without a new LocalTuya surface or Spook-like helpers.
- Do **not** probe Type A then Type B (or the reverse) as discovery; wrong low DPs can hit real controls on some firmwares.
- Both common maps share offsets: mode = switch + 1, scene = switch + 5.
- Manual Soft delivery check (not in the UI): scene hex `04464602007803e803e800000000464602007803e8000a00000000` with mode `scene`.
- Device diagnostics: `data.device_config.entities[]` for the light platform holds the real DPs. Diagnostics may include a full `local_key` — never commit or paste it.
