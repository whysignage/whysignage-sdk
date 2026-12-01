## Summary

<!-- Describe your SDK, schema, WASM, or plugin changes. -->

## Verification Checklist

- [ ] `cd packages/sdk-js && npm ci && npm run typecheck && npm run build && npm test` passes
- [ ] `node scripts/package-plugins.mjs --verify` passes
- [ ] `cd wasm/go && go test -v ./...` passes
- [ ] Store-Safe sandbox rules preserved
- [ ] **CLA Acceptance:** I agree to sign the WhySignage Contributor License Agreement via CLA Assistant
