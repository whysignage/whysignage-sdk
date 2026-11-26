# WhySignage Plugin SDK (`whysignage-sdk`) — v1.0.0

SDK ufficiale (licenza **MIT**) per sviluppare plugin Store-Safe, widget HTML5 e moduli AI Edge per **WhySignage**.

## Contenuto del Repository
- [`schemas/`](./schemas): Schemi JSON Draft 2020-12 (`plugin.schema.json`, `manifest.schema.json`, `registry.schema.json`, `wayfinder.schema.json`, `edge-sensor-event.schema.json`).
- [`packages/sdk-js/`](./packages/sdk-js): Client SDK JavaScript/TypeScript `@whysignage/sdk` (`whysignage-sdk.js`) con supporto `WhySignageNative`, `postMessage`, deeplink `whysignage://` e API `ai` / `sensors` GDPR-safe.
- [`plugins/`](./plugins): 9 manifest ufficiali dello Store (Wayfinder, Home Assistant, WordPress, Nextcloud, n8n, Grafana, CalDAV, AI Audience Counter, Local AI Voice Assistant).
- [`wasm/`](./wasm): Specifica ABI WebAssembly (Wazero) e SDK Go guest per backend isolati.
- [`examples/`](./examples): Plugin di riferimento (`hello-ticker`) e catalogo `registry.json` firmato.

## Sviluppo & Test
```bash
cd packages/sdk-js && npm ci && npm run typecheck && npm run build && npm test
cd ../../wasm/go && go test -v ./...
```
