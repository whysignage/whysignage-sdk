# Licensing & Ecosystem Model — WhySignage Plugin SDK

**WhySignage Plugin SDK** (`whysignage-sdk`) and the official community plugins in this repository are licensed under the permissive **MIT License** ([`LICENSE`](./LICENSE)).

This allows any developer, agency, or enterprise to build **either open-source or proprietary plugins, widgets, and WASM integrations** for WhySignage without copyleft restrictions on their plugin code.

---

## Relationship to WhySignage Core & Player

- **`whysignage-core`** and **`whysignage-player`** are dual-licensed under **GNU AGPLv3** + **WhySignage Commercial License**.
- Plugins built using `@whysignage/sdk` or the WhySignage WASM ABI communicate exclusively over documented public interfaces (`WhySignageBridge`, `postMessage`, `whysignage://`, JSON Schemas, and Wazero host imports) and remain independent under their chosen license (MIT or proprietary).
- Want managed hosting or commercial plugins/SLA? Visit **[cloud.whysignage.com](https://cloud.whysignage.com)** or contact **[licensing@whysignage.com](mailto:licensing@whysignage.com)**.
