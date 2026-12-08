# Radio Granellìk In-Store (`com.whysignage.radio-granellik`)

Official free In-Store Radio plugin for WhySignage, integrating [Radio Granellìk](https://radiogranellik.it/negozi.html) (`main-free` channel out-of-the-box) plus dedicated Pro genre channels and Track-by-Track Smart Feed support.

## Features
- **1-Click Free Channel (`main-free`):** Streams `https://stream.radiogranellik.it/live` (configurable via `manifest` / `config_endpoint` / manual override).
- **Pro Channels & Smart Feed (`track_by_track`):** Optional `api_token` / `license_key` unlocks themed channels (`retail-pop`, `chill-spa`, `lounge-bar`, `gym-energy`, `restaurant-acoustic`) and deterministic NTP-synchronized track feeds (`cue_in_ms` / `cue_out_ms`).
- **Now Playing Widget (`widget/index.html`):** Subscribes to `audio.track_changed` via `WhySignage.audio.onTrackChanged(...)` without opening a duplicate HTTP audio stream.

## Legal Notice
WhySignage is exclusively the playback software. All audio streams, music content, and any applicable copyright or neighboring-rights clearances (such as SIAE, SCF, or SGAE) are supplied and warranted directly by Radio Granellìk.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets (as well as third-party marks belonging to **Radio Granellìk**) are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** The plugin software is 100% free and unlocked with unlimited audio endpoints.
   - **WhySignage Cloud / Managed Plans:** Platform usage is subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Stream Rights & Pro Channels:**
   - **Third-Party Content & Music Rights:** All audio streams, musical works, and applicable public-performance / neighboring-rights clearances (such as SIAE, SCF, or SGAE) are supplied and warranted directly by **Radio Granellìk** ([`https://radiogranellik.it/negozi.html`](https://radiogranellik.it/negozi.html)) according to its commercial service terms and territorial scope.
   - **Pro Channels & Smart Feed Credentials:** Accessing themed Pro channels and the `track_by_track` Smart Feed requires a valid `api_token` / `license_key` issued directly by Radio Granellìk.
   - **Prohibition on Rebroadcasting:** Recording, archiving, restreaming, or redistributing Radio Granellìk audio streams outside authorized WhySignage playback endpoints is strictly prohibited unless expressly permitted by Radio Granellìk.
