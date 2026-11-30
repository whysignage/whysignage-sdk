# WhySignage Plugin SDK (`whysignage-sdk`) — v2.28.0

SDK ufficiale (licenza **MIT**) per sviluppare plugin Store-Safe, widget HTML5 e moduli AI Edge per **WhySignage**.

## Contenuto del Repository
- [`schemas/`](./schemas): Schemi JSON Draft 2020-12 (`plugin.schema.json`, `manifest.schema.json`, `registry.schema.json`, `wayfinder.schema.json`, `edge-sensor-event.schema.json`).
- [`packages/sdk-js/`](./packages/sdk-js): Client SDK JavaScript/TypeScript `@whysignage/sdk` v2.28.0 (`whysignage-sdk.js`) con supporto `WhySignageBridge`, `postMessage`, deeplink `whysignage://`, `storage.list`, `network.http`, `videowall.syncStatus` e API `ai` / `sensors` GDPR-safe.
- [`plugins/`](./plugins): 9 manifest ufficiali dello Store (Wayfinder, Home Assistant, WordPress, Nextcloud, n8n, Grafana, CalDAV, AI Audience Counter con analisi camera locale GDPR-safe, Local AI Voice Assistant Whisper/Ollama locale).
- [`wasm/`](./wasm): Specifica ABI WebAssembly (Wazero) con import host `ws_mqtt_publish` e `ws_ingest_media` ed SDK Go guest per backend isolati.
- [`examples/`](./examples): Plugin di riferimento (`hello-ticker`) e catalogo `registry.json` firmato Ed25519.

## Sviluppo & Test
```bash
cd packages/sdk-js && npm ci && npm run typecheck && npm run build && npm test
cd ../.. && node scripts/package-plugins.mjs --verify
cd wasm/go && go test -v ./...
```
