# Changelog — WhySignage Plugin SDK

## v2.32.3

- Moves registry signing to the protected local signer. Deploy Core 2.54.13 with the reviewed publisher before changing the default catalog.

- Updates the official Matchday scoreboard package (`com.whysignage.matchday` v0.2.0) with sport-specific fouls, cards, penalties, suspensions, service and possession indicators, live event callouts and referee alerts across all 14 sports. Matchday v0.2.0 requires Core 2.54.8 and Web Player 2.32.3 or later.

## v2.32.2

- Adds the official Matchday scoreboard package to the signed catalogue. Matchday requires Core 2.54.7 and Web Player 2.32.3 or later.

## v2.32.1 (2026-12-13)

- Harden widget and connector boundaries and the signed plugin release pipeline.
- Hardened plugin packages require Core 2.54.6 and trusted publisher configuration.

## v2.30.0 (2026-12-07)
- **Radio Granellìk In-Store (`plugins/radio-granellik`):** 10° plugin ufficiale gratuito MIT (`com.whysignage.radio-granellik`) con canale gratuito `main-free` 1-click, canali Pro a tema, client Smart Feed Track-by-Track (`smart-feed-client.ts`, `source-provider.ts`), dashboard di configurazione e widget `Now Playing`.
- **Audio & Radio Bridge + Schemas (`packages/sdk-js/`, `schemas/`):** API `WhySignage.audio` (`onTrackChanged` / `audio.track_changed`) ed estensione di `manifest.schema.json`, `plugin.schema.json` e `registry.schema.json` per canali audio in-store e firme PQC.
- **Hybrid PQC v2 Signing (`scripts/lib/pqc-v2.mjs`, `scripts/package-plugins.mjs`):** Firma doppia `Ed25519 + ML-DSA-65` (FIPS 204) per manifest e registry del Plugin Store, insieme ai vettori crittografici cross-lingua condivisi (`crypto-test-vectors-v2.json`).

## v2.28.0 (2026-11-30)
- Estesa `@whysignage/sdk` a `2.28.0`: RPC nativo `WhySignageBridge` su `storage.*` (`get`, `set`, `remove`, `list`, `clear`), `http.fetch`, `network.http`, `ai.reportPresence`, query live `videowall.syncStatus()` e permessi `mqtt.publish`, `media.ingest`, `sensors.emit`.
- Estesa ABI Go WebAssembly e WIT con gli import host `ws_mqtt_publish` (`MQTTPublish`) e `ws_ingest_media` (`IngestMedia`), integrati in `ha-bridge` e `nextcloud-sync` e ricompilati i rispettivi `.wasm`.
- Sostituiti i widget AI stub con stima locale camera/canvas GDPR-safe (`ai-audience-counter`) ed endpoint locale Whisper/Ollama RFC1918/loopback (`ai-voice-kiosk`).
- Aggiornati `schemas/plugin.schema.json`, `schemas/manifest.schema.json`, tutti i `plugin.json` ufficiali e `scripts/package-plugins.mjs` con firma Ed25519 per singolo `plugin.json` dentro ogni `.zip`.

## v1.6.0 (2026-11-26)
- Versione `@whysignage/sdk` aggiornata a `1.6.0` in allineamento al rilascio `v1.6.0` di WhySignage Core e Player (server SNTP integrato e OTA A/B end-to-end).

## v1.5.0 (2026-11-26)
- Aggiornato `schemas/manifest.schema.json` con `bandwidth_policy` (finestre download e rate limit) e `power_schedule` (HDMI-CEC/DDC-CI wake/sleep, giorni e ingresso predefinito).
- Versione `@whysignage/sdk` aggiornata a `1.5.0`.

## v1.4.0 (2026-11-26)
- Aggiornato `schemas/manifest.schema.json` con `extra_templates`, `template_schedules` (Template-Switching Dayparting), `playlist.items[].transition` (`fade`, `slide`, `none`) e `device_config.resolution` + `device_config.ntp_server`.
- Versione `@whysignage/sdk` aggiornata a `1.4.0`.

## v1.3.0 (2026-11-26)
- Aggiornato `schemas/manifest.schema.json` con `device_config` (incluso `screenshot_interval_sec`, `rotation_degrees`, `master_volume`, `bandwidth_kbps`) e supporto Dayparting `schedule_rule` sugli elementi playlist.
- Versione `@whysignage/sdk` aggiornata a `1.3.0`.

## v1.2.0 (2026-11-26)
- Aggiunto packager ufficiale [scripts/package-plugins.mjs](scripts/package-plugins.mjs) per generare pacchetti plugin `.zip` con SHA-256 e catalogo `registry.signed.json` firmato Ed25519 compatibile con `whysignage-core` (`pkg/plugin/registry.go`).
- Aggiunta pipeline GitHub Actions [release.yml](.github/workflows/release.yml) su tag `v*` con pubblicazione automatica di bundle `.zip` e registry firmato.
- Versione `@whysignage/sdk` aggiornata a `1.2.0`.

## v1.1.0 (2026-11-26)
- Aggiunti bundle HTML5 widget/dashboard offline-ready per tutti i 9 plugin ufficiali in `plugins/*`.
- Generati moduli WebAssembly `.wasm` reali (`plugin_init`, `whysignage.ws_log`, `whysignage.ws_kv_set`) per `home-assistant`, `nextcloud` e `n8n` con hash SHA-256 verificati in `v11_bundles.test.ts`.

## v1.0.0 (2026-11-26)
- Release stabile v1.0.0 dell'ecosistema SDK (**MIT**).
- Schemi JSON Draft 2020-12: `plugin.schema.json`, `manifest.schema.json`, `registry.schema.json`, `wayfinder.schema.json`, `edge-sensor-event.schema.json`.
- Client JS/TS `@whysignage/sdk` (`whysignage-sdk.js` ESM/CJS/IIFE) con bridge `playlist`, `template`, `zone`, `wayfinder`, `events`, `storage`, `locale`, `inactivity`, `ai` (GDPR-safe) e `sensors`.
- ABI Go WebAssembly (Wazero) sandboxata in `wasm/go`.
- 9 manifest ufficiali in `plugins/*` (`wayfinder`, `home-assistant`, `wordpress`, `nextcloud`, `n8n`, `grafana`, `caldav`, `ai-audience-counter`, `ai-voice-kiosk`).
