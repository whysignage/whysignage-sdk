# Third-Party Licenses & Notices — WhySignage Plugin SDK

WhySignage Plugin SDK (`whysignage-sdk`) uses the following third-party tools and dependencies during build, schema validation, and testing. The runtime `@whysignage/sdk` bundle has **zero external runtime dependencies**.

---

## 1. JavaScript / TypeScript Toolchain (`packages/sdk-js/package.json`)

| Package | License | Scope |
| :--- | :--- | :--- |
| `ajv` | MIT | JSON Schema Draft 2020-12 validation (dev/test) |
| `ajv-formats` | MIT | JSON Schema format validators (dev/test) |
| `esbuild` | MIT | Bundle & minifier (dev/build) |
| `typescript` | Apache-2.0 | Type checking & declaration emit (dev/build) |
| `vitest` | MIT | Unit test runner (dev/test) |

---

## 2. WASM Guest SDK (`wasm/go/go.mod`)

| Module | License | Scope |
| :--- | :--- | :--- |
| Go Standard Library | BSD-3-Clause | Zero external module dependencies |
