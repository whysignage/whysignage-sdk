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
| [`plugins/`](./plugins) | **34 official MIT-licensed Store plugins**: **Enterprise Advanced Suite (Block 2 · v2.41)** (**Eco-Power CEC** `com.whysignage.eco-power-cec`, **Internal Comms Bridge** `com.whysignage.internal-comms-bridge`, **Auto-Localizer QR** `com.whysignage.auto-localizer`, **Transit Departures GTFS** `com.whysignage.transit-departures`, **Smart Web Clipper** `com.whysignage.smart-web-clipper`, **Scan & Check Retail** `com.whysignage.scan-and-check`, **Programmatic DOOH VAST** `com.whysignage.programmatic-dooh`, **Smart Hours & Duty** `com.whysignage.smart-hours-duty`), **Operational 8-Plugin Suite** (**Live Sheets & CSV** `com.whysignage.sheets-sync`, **Authenticated Dashboard Proxy** `com.whysignage.auth-dashboard-proxy`, **Meeting Room Signage** `com.whysignage.room-signage`, **Emergency Override** `com.whysignage.emergency-override`, **Quick Storefront Remote** `com.whysignage.quick-store-remote`, **Social Reviews** `com.whysignage.social-reviews`, **Sponsor SoV** `com.whysignage.sponsor-sov`, **Weather Triggers** `com.whysignage.weather-triggers` — all with declarative `features[]` & `settings_schema[]` Easy/Pro tags), **Train Station FIDS & Solari Split-Flap** (`com.whysignage.train-fids`), **Smart Queue & QR Ticket + Ultra-Secure Web/App Booking** (`com.whysignage.queue`), **AI Creative Studio** (`com.whysignage.ai-studio`), **Dynamic QR Hub**, **Weather Pro**, **Airport FIDS & Solari Split-Flap**, **Smart Digital Menu**, **Radio Granellìk In-Store**, **Wayfinder**, **Home Assistant**, **WordPress**, **Nextcloud**, **n8n**, **Grafana**, **CalDAV**, **AI Audience Counter**, and **Local AI Voice Assistant** |
| [`wasm/`](./wasm) | WebAssembly (Wazero) ABI specification (`ws_log`, `ws_kv_*`, `ws_emit_event`, `ws_http_fetch_ex`, `ws_mqtt_publish`, `ws_ingest_media`) + pure-Go guest SDK |
| [`examples/matchday/`](./examples/matchday) | Matchday local pilot: a live sports desk and read-only scoreboard for WhySignage Web zones. Distributed separately from the signed Plugin Store. |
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

### Registry signing continuity and recovery

Official releases require two managed signing secrets:
`REGISTRY_ED25519_PRIVATE_KEY_PEM` and `REGISTRY_MLDSA65_SEED_B64U`.
Store only public key material in the independently reviewed
`config/registry-publisher.json`: the stable `key_id` and canonical unpadded
Base64url `ed25519_pub_b64u` (32 bytes) and `mldsa65_pub_b64u` (1952 bytes).
Verify the public bundle fingerprint through an independent operator channel before merging a
change to this file: SHA-256 of UTF-8 compact JSON array
`[key_id,ed25519_pub_b64u,mldsa65_pub_b64u]`, in that order. Individual
fingerprints are SHA-256 of raw public bytes, not of PEM or Base64 text.
The protected local signer derives the public keys from the signing secrets and compares both
public keys and the ID against that tracked pin before any package is written. It never uses temporary
keys for official releases. Local verification packages use a separate
development ID and are explicitly marked non-official.

**First trust transition.** Older catalogs can carry different public keys
under the same legacy publisher ID. That ID alone does not establish
continuity. Do not copy replacement pins from an unverified download and do not
assume existing Core installations will migrate automatically. Before enabling
the new publisher, verify the approved public values through an independent
operator channel and configure the Core trust store according to the installed
version. Current Core supports
`WHYSIGNAGE_OFFICIAL_REGISTRY_PUBKEY_B64` (standard Base64 Ed25519) and
`WHYSIGNAGE_OFFICIAL_REGISTRY_MLDSA65_PUBKEY_B64U` (unpadded Base64url
ML-DSA-65). Confirm the rollout on test first; operators that still pin the old
keys must update those pins before relying on verification of the new catalog.
Keep old releases immutable. Do not disable signature checks to migrate.

**Public verification.** Take `registry-publisher.json` from your independently
approved record and run `node scripts/verify-publisher-pin.mjs registry.pubkeys.json registry-publisher.json`
against the downloaded public bundle. Use `--fingerprints` only to display a bundle's
fingerprints for comparison; it does not establish trust. This checks the
public pins, not the signatures on a catalog or package. Continue to verify the
registry and archive signatures on Core.

**Recovery and rotation.** Keep the same signing pair and ID in separately
access-controlled encrypted recovery storage. Test restoration off production
by deriving its public fingerprints and comparing them to the independent
approval record. Never print private key material, paste it into chat, commit
it, or include it in build artifacts. If a secret is absent or mismatched,
stop publication and restore the known pair in the secret store; no changes
to approved public values are needed for ordinary recovery. If compromise or
irrecoverable loss requires rotation, approve a new pair and new ID, plan a
separate Core trust rollout with an operator-confirmed test, and only then
replace the pins and release. Require a separate review of trusted pin changes and restrict release tags.
Run the local verification suite on the exact approved commit. Use a clean
checkout and the protected local signer to produce the signed release in a
new directory. Verify the signed catalog, every archive digest and the
publisher pin before creating a release tag. Keep publication separate from
signing. Never overwrite a published version or use a development package
as a release artifact.

The release workflow builds and tests without the publisher keys, signs
without repository write access, and publishes the finished artifact in a
separate job.

### Offline localization

The official packager includes a UTF-8 `locales.json` with the display name and
technical summary in all 14 supported languages. The signed manifest ID stays
stable. Dashboard HTML accepts `ui_locale`. Widgets use the display language,
with `lang` or `locale` when applicable, and fall back to the browser language.
Regional Portuguese variants are distinct. Feed text, venue names, user data
and protocol values remain unchanged. Third-party plugin directories are
packaged without injecting official strings.

Run `node --test scripts/locales/package.test.mjs` to validate the language
matrix, packaged scripts and Matchday size limit. Matchday includes a localized
fork of the renderer. Its generator writes a comparison baseline outside the
plugin directory to avoid overwriting the localized source.
