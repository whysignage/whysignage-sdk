# Contributing to WhySignage Plugin SDK

Thank you for contributing to `whysignage-sdk`!

## 1. Mandatory Contributor License Agreement (CLA)

Before any Pull Request can be merged, **every external contributor must sign the WhySignage [Contributor License Agreement (`CLA.md`)](https://github.com/whysignage/whysignage-core/blob/main/CLA.md)** via **CLA Assistant** directly on the Pull Request.

## 2. Guidelines & Verification

1. Fork the repository and create a branch from `main` (`feat/...` or `fix/...`).
2. Run all checks before opening a PR:
   ```bash
   cd packages/sdk-js && npm ci && npm run typecheck && npm run build && npm test
   cd ../.. && node scripts/package-plugins.mjs --verify
   cd wasm/go && go test -v ./...
   ```
3. Use **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`).
4. Keep all client extensions compliant with **App Store sandbox policies** (never download or execute native binary code at runtime).
5. Respect [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) and [`TRADEMARK.md`](./TRADEMARK.md).
6. Report security vulnerabilities privately via [`SECURITY.md`](./SECURITY.md).
