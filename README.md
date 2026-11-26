# WhySignage Plugin SDK (`whysignage-sdk`)

SDK ufficiale (licenza MIT) per sviluppare plugin e widget cross-platform per **WhySignage**.

## Struttura

- [`schemas/`](./schemas): Schemi JSON Draft 2020-12 (`plugin.schema.json`, `manifest.schema.json`).
- [`packages/sdk-js/`](./packages/sdk-js): Client SDK JavaScript/TypeScript (`whysignage-sdk.js`) con supporto `WhySignageNative`, `postMessage` e deeplink `whysignage://`.
- [`wasm/`](./wasm): Specifica ABI WebAssembly (Wazero) e helper Go per estensioni backend sandboxate.
- [`examples/hello-ticker/`](./examples/hello-ticker): Plugin di riferimento completo (Widget HTML5 + Dashboard Config UI + Backend WASM).

## Sviluppo Locale

```bash
cd packages/sdk-js
npm install
npm run typecheck
npm run build
npm test
```

```bash
cd wasm/go
go test ./...
```
