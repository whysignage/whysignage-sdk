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
  <a href="./CHANGELOG.md"><img src="https://img.shields.io/badge/Release-v2.30.0-emerald.svg" alt="Release v2.30.0"></a>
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
| [`plugins/`](./plugins) | 24 official MIT-licensed Store plugins: **Operational 8-Plugin Suite** (**Live Sheets & CSV** `com.whysignage.sheets-sync`, **Authenticated Dashboard Proxy** `com.whysignage.auth-dashboard-proxy`, **Meeting Room Signage** `com.whysignage.room-signage`, **Emergency Override** `com.whysignage.emergency-override`, **Quick Storefront Remote** `com.whysignage.quick-store-remote`, **Social Reviews** `com.whysignage.social-reviews`, **Sponsor SoV** `com.whysignage.sponsor-sov`, **Weather Triggers** `com.whysignage.weather-triggers` — all with declarative `features[]` & `settings_schema[]` Easy/Pro tags), plus **AI Creative Studio** (`com.whysignage.ai-studio`), **Dynamic QR Hub**, **Weather Pro**, **Airport FIDS & Solari Split-Flap**, **Smart Digital Menu**, **Smart Queue**, **Radio Granellìk In-Store**, **Wayfinder**, **Home Assistant**, **WordPress**, **Nextcloud**, **n8n**, **Grafana**, **CalDAV**, **AI Audience Counter**, and **Local AI Voice Assistant** |
| [`wasm/`](./wasm) | WebAssembly (Wazero) ABI specification (`ws_log`, `ws_kv_*`, `ws_emit_event`, `ws_http_fetch_ex`, `ws_mqtt_publish`, `ws_ingest_media`) + pure-Go guest SDK |
| [`examples/`](./examples) | Reference plugin (`hello-ticker`) and Hybrid PQC v2 (`Ed25519 + ML-DSA-65`) signed `registry.json` packaging workflow (`scripts/lib/pqc-v2.mjs`) |

---

## Quick Start (Development & Verification)

```bash
git clone https://github.com/whysignage/whysignage-sdk.git
cd whysignage-sdk

# Build & test @whysignage/sdk
cd packages/sdk-js && npm ci && npm run typecheck && npm run build && npm test

# Verify & package all 24 official plugins + schemas (25 total with reference example)
cd ../.. && node scripts/package-plugins.mjs --verify

# Test Go WASM guest SDK
cd wasm/go && go test -v ./...
```

---

## Ecosystem & Licensing

- **Control Plane & Server:** [`whysignage/whysignage-core`](https://github.com/whysignage/whysignage-core) (AGPLv3 + Commercial)
- **Client Player:** [`whysignage/whysignage-player`](https://github.com/whysignage/whysignage-player) (AGPLv3 + Commercial)
- **Smart TV & Browser Web Player:** [`whysignage/whysignage-web-player`](https://github.com/whysignage/whysignage-web-player) (AGPLv3 + Commercial — Samsung Tizen, LG webOS & PWA)
- **Licensing:** **MIT License** ([`LICENSE`](./LICENSE) & [`COMMERCIAL-LICENSE.md`](./COMMERCIAL-LICENSE.md)). Third-party dev tools listed in [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md).
- **Trademark:** WhySignage name, WhySignage logo, and `/brand/` assets are excluded from MIT — see [`TRADEMARK.md`](./TRADEMARK.md).
- **Contributing & Security:** [`CONTRIBUTING.md`](./CONTRIBUTING.md) | [`SECURITY.md`](./SECURITY.md)
