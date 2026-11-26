# Changelog — WhySignage Plugin SDK

## v1.0.0 (2026-11-26)
- Release stabile v1.0.0 dell'ecosistema SDK (**MIT**).
- Schemi JSON Draft 2020-12: `plugin.schema.json`, `manifest.schema.json`, `registry.schema.json`, `wayfinder.schema.json`, `edge-sensor-event.schema.json`.
- Client JS/TS `@whysignage/sdk` (`whysignage-sdk.js` ESM/CJS/IIFE) con bridge `playlist`, `template`, `zone`, `wayfinder`, `events`, `storage`, `locale`, `inactivity`, `ai` (GDPR-safe) e `sensors`.
- ABI Go WebAssembly (Wazero) sandboxata in `wasm/go`.
- 9 manifest ufficiali in `plugins/*` (`wayfinder`, `home-assistant`, `wordpress`, `nextcloud`, `n8n`, `grafana`, `caldav`, `ai-audience-counter`, `ai-voice-kiosk`).
