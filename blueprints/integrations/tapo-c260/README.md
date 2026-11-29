# Tapo C260 — Advanced Camera Card setup

Lovelace card YAML for a [TP-Link Tapo C260](https://www.tp-link.com/) (pan/tilt, microSD) using:

| Piece | Project |
| --- | --- |
| Integration | [Tapo: Cameras Control](https://github.com/JurajNyiri/HomeAssistant-Tapo-Control) |
| Card | [Advanced Camera Card](https://github.com/dermotduffy/advanced-camera-card) (ACC **≥ 8.1** for JPG stills) |
| Live provider | [WebRTC Camera](https://github.com/AlexxIT/WebRTC) (AlexxIT) — ACC `live_provider: webrtc-card` |

Companion files in this folder:

- [`tapo-c260-advanced-camera-card.yaml`](./tapo-c260-advanced-camera-card.yaml) — paste as a Lovelace **Manual** card
- [`tapo-c260-media-browser-card.yaml`](./tapo-c260-media-browser-card.yaml) — optional iframe for raw **Tapo: Recordings**

This is **not** a Home Assistant automation/script blueprint import. Copy the YAML into a dashboard card after replacing every `REPLACE_*` token.

---

## Placeholders

Search the YAML for `REPLACE_` and substitute once across the file(s). Values come from Home Assistant after Tapo Control adds the camera.

| Placeholder | Example shape | How to find it in HA |
| --- | --- | --- |
| `REPLACE_DEVICE_SLUG` | `living_room_camera` | Settings → Devices & services → **Tapo: Cameras Control** → open the C260 device. Entity IDs look like `camera.<slug>_hd_stream`, `button.<slug>_move_left`. The slug is the shared middle segment (everything between the domain and `_hd_stream` / `_move_left`). Developer tools → States: filter by the device name to list them. |
| `REPLACE_CAMERA_TITLE` | `Living Room Camera` | Friendly label on the live tile. Use the device name from the Tapo Control device page, or any title you prefer. |
| `REPLACE_SYNCED_FOLDER_ID` | `living_room_camera_synced` | Arbitrary ACC folder id (letters, numbers, underscores). Keep it unique on the dashboard. Convention: `<slug>_synced`. Must match `cameras[].media.folders` and `folders[].id`. |
| `REPLACE_SYNCED_FOLDER_TITLE` | `Living Room synced MP4` | Display name for the synced Local media folder in Iris → Folders. |
| `REPLACE_RECORDINGS_FOLDER_ID` | `living_room_camera_recordings` | Arbitrary ACC folder id for the optional Tapo date browse. Convention: `<slug>_recordings`. |
| `REPLACE_RECORDINGS_FOLDER_TITLE` | `Living Room Camera dates` | Display name for that date-browse folder. |
| `REPLACE_COLD_STORAGE_FOLDER` | `living_room_camera` | Last path segment of the Tapo Control **cold storage path**. If cold storage is `/media/tapo_control/living_room_camera`, this token is `living_room_camera`. Device → **Configure** → **Configure media**. Also visible under Media → Local media → `tapo_control` → that folder. |
| `REPLACE_TAPO_ENTRY_ID` | `01ABCDEF…` | Media → **Tapo: Recordings** → open your camera. Copy the browser address. The `entry=` query value (URL-decoded) is the entry id. Used in the optional recordings folder URL and the iframe card. |
| `REPLACE_TAPO_ENTRY_TITLE_ENCODED` | `Living%2BRoom%2BCamera` | Same Media URL: the `title=` value **as already percent-encoded** in the address bar (spaces often appear as `+` → `%2B` in path form). Do not re-encode if you paste from the URL. |
| `REPLACE_PRESET_OPTION` | `Dining` | Only after you create a PTZ preset. Developer tools → States → `select.<slug>_move_to_preset` → `options` attribute. Use the **exact** string. Leave `ptz.presets` commented until this exists. |

**Entity pattern after slug replace:** `camera.REPLACE_DEVICE_SLUG_hd_stream` → `camera.living_room_camera_hd_stream`, and the same for `binary_sensor.*_motion`, `button.*_move_*`, `switch.*_privacy`, etc.

If a menu entity is missing on your device, delete that `elements` entry rather than leaving a broken ID.

---

## What this card does

| On live | Behind Iris menu |
| --- | --- |
| HD WebRTC stream | Privacy, record-to-SD, night vision, motion, siren, LED, auto track, mic mute, flip, lens, motion detection, PTZ angle |
| PTZ pad (**no Home** until presets exist) | Go to preset (empty until you create one), calibrate (**hold**) |
| Recent **synced mp4** strip **below** live | Folders / Gallery / Timeline / fullscreen / PTZ toggle |

**Not included:** HDR (C260 has no `switch.*_hdr`), live SD substream, Frigate event chips, ACC native clips/snapshots/reviews.

---

## Setup

### 1. Tapo app

1. Initialize the microSD card and enable recording.
2. Turn **Third-Party Compatibility** **On**.
3. Set Video Quality to the resolution you want for **new** recordings (4K if offered).
4. Do **not** also add this camera via ONVIF + official TP-Link at the same time as Tapo Control (stream conflicts).

### 2. Install integrations / frontend (HACS)

1. HACS → **Tapo: Cameras Control** → install → restart Home Assistant.
2. HACS → **Advanced Camera Card** → install (**≥ 8.1.0** for sibling `thumbs/` stills).
3. HACS → **WebRTC Camera** ([AlexxIT/WebRTC](https://github.com/AlexxIT/WebRTC)) → install → restart. The card YAML sets `live_provider: webrtc-card` so live uses this provider.

### 3. Add the camera in Tapo Control

1. Settings → Devices & services → **Tapo: Cameras Control** → add the C260.
2. Note `REPLACE_DEVICE_SLUG` from the entity IDs (see Placeholders).
3. On the device → **Configure** → set the **Cloud password** (required to list/play SD media when not cached).

### 4. Media Sync → `/media/tapo_control/REPLACE_COLD_STORAGE_FOLDER`

Synced Local mp4s are what **Gallery**, **Timeline**, and the **live thumbnail strip** play. Raw `media-source://tapo_control` date folders are **not** used as camera media (Invalid URI).

1. On the host, create the cold-storage directory **before** saving the form (must already exist):

   ```bash
   mkdir -p /media/tapo_control/REPLACE_COLD_STORAGE_FOLDER
   ```

2. Device → **Configure** → **Configure media** (not Configure device).
3. Set:

   | Field | Value |
   | --- | --- |
   | **Number of hours to keep synchronized** | > 0 (blank = sync never runs) |
   | **Cold storage path** | `/media/tapo_control/REPLACE_COLD_STORAGE_FOLDER` |
   | **Cache thumbnails** / **Preload thumbnails** | On (fills `thumbs/`) |

4. Turn on `switch.REPLACE_DEVICE_SLUG_media_sync` (or the matching media-sync switch if named differently).
5. Wait until Local media shows files:

   | Path | Contents |
   | --- | --- |
   | `/media/tapo_control/REPLACE_COLD_STORAGE_FOLDER/videos/` | `{unixStart}-{unixEnd}.mp4` |
   | `/media/tapo_control/REPLACE_COLD_STORAGE_FOLDER/thumbs/` | matching `{unixStart}-{unixEnd}.jpg` |

   Folder name is **`thumbs`**, not `thumbnails`.

6. Copy the Media browser URL for the **videos** folder (used in YAML `folders[].ha.url`):

   1. Sidebar → **Media** → Local media / My media  
   2. `tapo_control` → `REPLACE_COLD_STORAGE_FOLDER` → **`videos`**  
   3. Copy address → keep as relative `/media-browser/...` (host optional)

   Pattern after encoding (token still visible as the folder segment):

   ```text
   /media-browser/browser/app%2Cmedia-source%3A%2F%2Fmedia_source/%2Cmedia-source%3A%2F%2Fmedia_source%2Flocal%2Ftapo_control/%2Cmedia-source%3A%2F%2Fmedia_source%2Flocal%2Ftapo_control%2FREPLACE_COLD_STORAGE_FOLDER/%2Cmedia-source%3A%2F%2Fmedia_source%2Flocal%2Ftapo_control%2FREPLACE_COLD_STORAGE_FOLDER%2Fvideos
   ```

### 5. Paste the Advanced Camera Card

1. Replace every `REPLACE_*` token in [`tapo-c260-advanced-camera-card.yaml`](./tapo-c260-advanced-camera-card.yaml).
2. Edit dashboard → Add card → Manual → paste the YAML.
3. Save.

Key YAML choices already set:

| Setting | Value |
| --- | --- |
| `engine` | `generic` (**not** `tplink` — official TP-Link Smart Home ≠ Tapo Control) |
| Live | `camera.…_hd_stream` + `live_provider: webrtc-card` (AlexxIT WebRTC) |
| Camera media | `type: folder` → synced Local `videos/` |
| Live thumbnails | `mode: below` (recent synced clips under the stream) |
| Gallery | Same synced folder (playable mp4s + `thumbs/` JPGs when present) |
| Timeline | Ribbon of synced mp4 **start times**; `show_recordings: false` |
| PTZ | Relative `button.press` moves; **Home hidden** until presets exist |
| HDR | Commented out — C260 does not expose it |
| Triggers | `binary_sensor.…_motion` → jump to **live** (not timeline markers) |

### 6. Optional — Tapo date browse / iframe

- Iris → **Folders** → your recordings folder browses `media-source://tapo_control` by day. Dates only in ACC; clips are not reliably playable there.
- For full HA Media playback of Tapo recordings, add a **second** card from [`tapo-c260-media-browser-card.yaml`](./tapo-c260-media-browser-card.yaml) (iframe). Fill `REPLACE_TAPO_ENTRY_ID` and `REPLACE_TAPO_ENTRY_TITLE_ENCODED` from Media → Tapo: Recordings → your camera URL.

### 7. Optional — create PTZ presets, then enable Home

`select.REPLACE_DEVICE_SLUG_move_to_preset` is empty until presets exist (`valid options are: .`). Do **not** call `option: Home` until then.

**Tapo app:** aim camera → save a named preset → privacy **off** → check Developer tools → States → that select’s `options`. Reload Tapo Control if still empty.

**Or HA service:**

```yaml
service: tapo_control.save_preset
target:
  entity_id: camera.REPLACE_DEVICE_SLUG_hd_stream
data:
  name: REPLACE_PRESET_OPTION
```

Then in the ACC YAML:

1. Uncomment `cameras[].ptz.presets` and set `option:` to the **exact** select option string (`REPLACE_PRESET_OPTION`).
2. Set `live.controls.ptz.hide_home: false` and `menu.buttons.ptz_home.enabled: true`.

Calibrate stays Iris menu **hold** → `button.…_calibrate` (motor recalibration, not a scene preset).

### 8. Smoke-check

1. Live HD + WebRTC plays; PTZ arrows move the camera.
2. Strip **below** live shows recent synced clips (JPG stills if `thumbs/` filled; else video icons).
3. Iris → **Gallery** plays synced mp4s; **Timeline** places them by unix start time.
4. Motion → card jumps to live.
5. Home is **absent** until step 7.
6. No HDR control (expected on C260).

---

## After paste — quick map

| Action | Expected |
| --- | --- |
| **Live** | HD + PTZ; synced-mp4 strip below |
| Iris → **Gallery** | Synced `videos/` tiles (+ `thumbs/` JPGs when present) |
| Iris → **Timeline** | Clip **start** markers from filenames — not person/motion event chips |
| Iris → **Folders** | Synced MP4 folder and/or Tapo date browse |
| Motion binary_sensor | Live cutaway only |

Folder parsers (synced):

1. `startdate` — first digit run, `format: t` (unix seconds from `1732644000-1732644120.mp4`)
2. `thumbnail` — rewrites media id `…/videos/….mp4` → `…/thumbs/….jpg` (ACC ≥ 8.1)

---

## Limitations (current stack)

| Wanted | Status |
| --- | --- |
| Frigate-style detection/review chips on Timeline or under live | **No** — needs Frigate (or similar) on RTSP HD |
| Plot HA / MQTT binary_sensor history on Timeline | **No** — ACC does not ingest entity history as events |
| Playable clips from raw `media-source://tapo_control` inside ACC | **Unreliable** — use synced Local mp4s (or the iframe card) |
| `cameras[].media` → tapo_control date dirs | **Don’t** — Invalid URI |
| Optical zoom / continuous PTZ | **No** on C260 / Tapo Control (relative steps only) |
| HDR toggle | **No** on C260 |
| Home preset | **Off** until real Tapo presets exist |
| Live SD substream | **Omitted** on purpose (HD only) |
| `engine: tplink` | **Wrong** for Tapo Control — use `generic` |

Motion / optional person sensors only drive **live triggers**, not timeline markers.

---

## Entity reference (after slug replace)

| Role | Entity |
| --- | --- |
| Live HD | `camera.REPLACE_DEVICE_SLUG_hd_stream` |
| Motion trigger | `binary_sensor.REPLACE_DEVICE_SLUG_motion` |
| PTZ moves | `button.REPLACE_DEVICE_SLUG_move_{left,right,up,down}` |
| PTZ angle | `number.REPLACE_DEVICE_SLUG_movement_angle` |
| Presets | `select.REPLACE_DEVICE_SLUG_move_to_preset` |
| Calibrate | `button.REPLACE_DEVICE_SLUG_calibrate` |
| Privacy / record SD / LED / auto track / mic mute / flip / lens | matching `switch.REPLACE_DEVICE_SLUG_*` |
| Night vision / motion detection | matching `select.REPLACE_DEVICE_SLUG_*` |
| Siren | `button.…_manual_alarm_start` / `_stop` |
| HDR | **Not on C260** — leave commented |

**Media identity**

| Item | Value |
| --- | --- |
| Cold storage | `/media/tapo_control/REPLACE_COLD_STORAGE_FOLDER` |
| ACC synced folder id | `REPLACE_SYNCED_FOLDER_ID` |
| Tapo media entry | `REPLACE_TAPO_ENTRY_ID` / title encoded as `REPLACE_TAPO_ENTRY_TITLE_ENCODED` |

---

## Schema gotchas (keep)

1. Quote PTZ mode: `live.controls.ptz.mode: 'on'` (unquoted `on` becomes a boolean).
2. Do not `capabilities.force: [ptz]` — only `2-way-audio` is allowed there.
3. Timeline thumbnail `mode` enum: `none` \| `above` \| `below` \| `left` \| `right` (not `underneath`).
4. `media_gallery` thumbnails have no `mode` key.

## YAML vs ACC defaults

The card YAML only sets **overrides**. Keys that match ACC defaults were trimmed. Do not re-add them unless you need a non-default value.

Must-keep overrides for this Tapo setup: `engine: generic`, `live_provider: webrtc-card`, `media.type: folder`, PTZ `actions_*`, `hide_home` / `hide_zoom`, live thumbnails `below`, timeline `ribbon` + `show_recordings: false` + 24h window, motion `triggers.entities`, `status_bar.style: none`, `dimensions.aspect_ratio_mode: static`, Iris `elements`, and menu disables for default-on clutter (`call`, `download`, `info`, `cameras`, `substreams`, …).

---

## Links

- Tapo Control: [README](https://github.com/JurajNyiri/HomeAssistant-Tapo-Control/blob/main/README.md)
- WebRTC Camera (AlexxIT): [README](https://github.com/AlexxIT/WebRTC)
- ACC: [docs](https://card.camera/) · [cameras / media](https://github.com/dermotduffy/advanced-camera-card/blob/main/docs/configuration/cameras/README.md) · [live](https://github.com/dermotduffy/advanced-camera-card/blob/main/docs/configuration/live.md)
