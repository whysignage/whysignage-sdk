<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/whysignage-logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="brand/whysignage-logo-light.svg">
    <img alt="WhySignage Logo" src="brand/whysignage-logo-light.svg" width="420">
  </picture>
</p>

<h3 align="center">Official Store-Safe Plugin SDK, JSON Schemas, WASM ABI &amp; Free Plugins for WhySignage</h3>

<p align="center">
  <a href="https://github.com/whysignage/whysignage-sdk/actions/workflows/ci.yml"><img src="https://github.com/whysignage/whysignage-sdk/actions/workflows/ci.yml/badge.svg" alt="CI Status"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License: MIT"></a>
  <a href="./CHANGELOG.md"><img src="https://img.shields.io/badge/Release-v2.41.0-emerald.svg" alt="Release v2.41.0"></a>
</p>

---

**WhySignage Plugin SDK** (`whysignage-sdk`) provides everything needed to build Store-Safe HTML5 widgets, isolated WebAssembly backend plugins, and Edge AI / In-Store Radio integrations for **[WhySignage](https://github.com/whysignage/whysignage-core)**.

> Looking for managed digital signage hosting? Try **[WhySignage Cloud](https://cloud.whysignage.com)**.

---

## Repository Contents

| Directory | Description |
| :--- | :--- |
| [`schemas/`](./schemas) | Canonical JSON Schemas Draft 2020-12 (`plugin`, `manifest`, `registry`, `wayfinder`, `edge-sensor-event`), including In-Store Radio audio fields and Hybrid PQC v2 signatures |
| [`packages/sdk-js/`](./packages/sdk-js) | Zero-dependency `@whysignage/sdk` (`whysignage-sdk.js`) with `WhySignageBridge`, `audio.onTrackChanged`, `postMessage`, `whysignage://` deeplinks, `storage.list`, `network.http`, `videowall.syncStatus`, GDPR-safe `ai` / `sensors` APIs & PQC v2 cross-language test vectors (`@noble/post-quantum` + `@noble/curves`) |
| [`plugins/`](./plugins) | **33 official MIT-licensed Store plugins**: **Enterprise Advanced Suite (Block 2 · v2.41)** (**Eco-Power CEC** `com.whysignage.eco-power-cec`, **Internal Comms Bridge** `com.whysignage.internal-comms-bridge`, **Auto-Localizer QR** `com.whysignage.auto-localizer`, **Transit Departures GTFS** `com.whysignage.transit-departures`, **Smart Web Clipper** `com.whysignage.smart-web-clipper`, **Scan & Check Retail** `com.whysignage.scan-and-check`, **Programmatic DOOH VAST** `com.whysignage.programmatic-dooh`, **Smart Hours & Duty** `com.whysignage.smart-hours-duty`), **Operational 8-Plugin Suite** (**Live Sheets & CSV** `com.whysignage.sheets-sync`, **Authenticated Dashboard Proxy** `com.whysignage.auth-dashboard-proxy`, **Meeting Room Signage** `com.whysignage.room-signage`, **Emergency Override** `com.whysignage.emergency-override`, **Quick Storefront Remote** `com.whysignage.quick-store-remote`, **Social Reviews** `com.whysignage.social-reviews`, **Sponsor SoV** `com.whysignage.sponsor-sov`, **Weather Triggers** `com.whysignage.weather-triggers` — all with declarative `features[]` & `settings_schema[]` Easy/Pro tags), **Train Station FIDS & Solari Split-Flap** (`com.whysignage.train-fids`), **Smart Queue & QR Ticket + Ultra-Secure Web/App Booking** (`com.whysignage.queue`), **AI Creative Studio** (`com.whysignage.ai-studio`), **Dynamic QR Hub**, **Weather Pro**, **Airport FIDS & Solari Split-Flap**, **Smart Digital Menu**, **Radio Granellìk In-Store**, **Wayfinder**, **Home Assistant**, **WordPress**, **Nextcloud**, **n8n**, **Grafana**, **CalDAV**, **AI Audience Counter**, and **Local AI Voice Assistant** |
| [`wasm/`](./wasm) | WebAssembly (Wazero) ABI specification (`ws_log`, `ws_kv_*`, `ws_emit_event`, `ws_http_fetch_ex`, `ws_mqtt_publish`, `ws_ingest_media`) + pure-Go guest SDK |
| [`examples/`](./examples) | Reference plugin (`hello-ticker`) and Hybrid PQC v2 (`Ed25519 + ML-DSA-65`) signed `registry.json` packaging workflow (`scripts/lib/pqc-v2.mjs`) |

---

## Quick Start (Development & Verification)

```bash
git clone https://github.com/whysignage/whysignage-sdk.git
cd whysignage-sdk

# Build & test @whysignage/sdk
cd packages/sdk-js && npm ci && npm run typecheck && npm run build && npm test

# Verify & package all 33 official plugins + schemas (34 total with reference example)
cd ../.. && node scripts/package-plugins.mjs --verify

# Test Go WASM guest SDK
cd wasm/go && go test -v ./...
```

---

## Plugin Licensing & Conditions of Use

- **MIT License Across All 34 Packaged Plugins:** Every plugin under [`plugins/`](./plugins) (33 official plugins) and [`examples/hello-ticker`](./examples/hello-ticker) is released under the **MIT License** ([`LICENSE`](./LICENSE)) and declares `"license": "MIT"` in its `plugin.json`.
- **Self-Hosted Free vs. Cloud Entitlements:** On self-hosted `whysignage-core` (**GNU AGPLv3**), all 33 official plugins and their declarative `features[]` (`default_self_hosted: true`) run unlocked with zero fees or screen limits. On **WhySignage Cloud** (operated B2B by Advixy, S.L.), selected capabilities follow declarative `min_cloud_tier` / `addon_key` entitlements and [WhySignage Terms of Service](https://whysignage.com/legal/terms/).
- **Per-Plugin Conditions of Use:** Each plugin directory contains an individual `README.md` specifying its exact license, Open-Core boundary, third-party data/API terms (e.g., **Radio Granellìk** royalty-free track certification & operator duty to verify national public-broadcast obligations; **MET Norway / DWD / Fintraffic / iRail** CC BY 4.0 and **Entur** NLOD open data; **Avinor** XML attribution; BYO AI/flight/rail/BI keys), GDPR Data Controller obligations, and safety disclaimers (e.g., `emergency-override` non-life-safety notice).
- **Proprietary Enterprise Modules:** Separate commercial modules (`pkg/dooh` OpenRTB/VAST backfill and `extracted/authweb`) live outside this repository in the private `whysignage-plugins-pro` repository.

---

## Ecosystem & Licensing

- **Control Plane & Server:** [`whysignage/whysignage-core`](https://github.com/whysignage/whysignage-core) (AGPLv3 + Commercial)
- **Client Player:** [`whysignage/whysignage-player`](https://github.com/whysignage/whysignage-player) (AGPLv3 + Commercial)
- **Smart TV & Browser Web Player:** [`whysignage/whysignage-web-player`](https://github.com/whysignage/whysignage-web-player) (AGPLv3 + Commercial — Samsung Tizen, LG webOS & PWA)
- **Licensing:** **MIT License** ([`LICENSE`](./LICENSE) & [`COMMERCIAL-LICENSE.md`](./COMMERCIAL-LICENSE.md)). Third-party dev tools listed in [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md).
- **Trademark:** WhySignage name, WhySignage logo, and `/brand/` assets are excluded from MIT — see [`TRADEMARK.md`](./TRADEMARK.md).
- **Contributing & Security:** [`CONTRIBUTING.md`](./CONTRIBUTING.md) | [`SECURITY.md`](./SECURITY.md)


### Trusted browser embeds

Native bridge callbacks are unchanged. Browser SDK messages must come from the
actual parent window and a trusted exact origin. A regular HTTP(S) page trusts
its own origin by default (HTTP only for localhost or a loopback address).
For a dedicated cross-origin Web Player, configure the public HTTPS player
origin in Core with `WHYSIGNAGE_TRUSTED_PLAYER_ORIGIN` (scheme, host, optional
port, no slash or path). Core passes this as the trusted startup global.
Custom trusted hosts can instead provide the same exact origin using the
`trustedParentOrigin` SDK initialization option. Do not copy the value from a
referrer, URL parameter, or an incoming message.

Production registry releases require the existing Ed25519 and ML-DSA-65
publisher secrets and the configured key ID. The release workflow builds and
tests without the publisher keys, signs without repository write access, and
publishes the finished artifact in a separate job.
