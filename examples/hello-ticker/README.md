# Hello Ticker (`com.whysignage.hello-ticker`)

Reference **Store-Safe HTML5 ticker widget** and packaging test fixture demonstrating the three tiers of the **WhySignage Plugin SDK** (`@whysignage/sdk`, JSON Schema Draft 2020-12 manifests, and Hybrid PQC `Ed25519 + ML-DSA-65` `SignedEnvelopeV2` bundling).

## Features
- **Permissions (`plugin.json`):** `events.emit`, `storage.kv`.
- **Store-Safe Sandbox:** Pure client-side HTML5 ticker with local key/value persistence (`localStorage` fallback when offline) and zero external network dependencies.
- **Reference Starter:** Intended as a template for developers building custom MIT or proprietary plugins using `@whysignage/sdk`.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud subscription terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions & Compliance:**
   - **Demonstration & Template Scope:** Provided as an SDK reference example without production SLA guarantees. Operators replacing sample copy are responsible for the accuracy and legal compliance of any displayed text.
