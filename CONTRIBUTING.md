# Contributing to WhySignage Plugin SDK

Grazie per il tuo interesse nello sviluppo di plugin e miglioramenti per `whysignage-sdk`.

1. Fai il fork del repository e crea un branch (`feat/...` o `fix/...`).
2. Assicurati che `npm run typecheck`, `npm run build`, `npm test` (in `packages/sdk-js`) e `go test ./...` (in `wasm/go`) passino senza errori.
3. Usa Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
4. Tutte le estensioni client devono rimanere compatibili con le policy sandbox degli App Store (nessun download di codice binario nativo a runtime).
