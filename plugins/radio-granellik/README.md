# Radio Granellìk In-Store (`com.whysignage.radio-granellik`)

Official free In-Store Radio plugin for WhySignage, integrating [Radio Granellìk](https://radiogranellik.it/negozi.html) (`main-free` channel out-of-the-box) plus dedicated Pro genre channels and Track-by-Track Smart Feed support.

## Features
- **1-Click Free Channel (`main-free`):** Streams `https://stream.radiogranellik.it/live` (configurable via `manifest` / `config_endpoint` / manual override).
- **Pro Channels & Smart Feed (`track_by_track`):** Optional `api_token` / `license_key` unlocks themed channels (`retail-pop`, `chill-spa`, `lounge-bar`, `gym-energy`, `restaurant-acoustic`) and deterministic NTP-synchronized track feeds (`cue_in_ms` / `cue_out_ms`).
- **Now Playing Widget (`widget/index.html`):** Subscribes to `audio.track_changed` via `WhySignage.audio.onTrackChanged(...)` without opening a duplicate HTTP audio stream.

## Legal Notice
WhySignage is exclusively the playback software. All audio streams, music content, and any applicable copyright or neighboring-rights clearances (such as SIAE, SCF, or SGAE) are supplied and warranted directly by Radio Granellìk.
