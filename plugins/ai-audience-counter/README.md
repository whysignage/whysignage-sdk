# AI Edge Anonymous Audience & Dwell Counter (`com.whysignage.ai-audience-counter`)

GDPR-safe **edge audience counting and dwell-time analytics** plugin for WhySignage (`v2.28+`), powered by local ONNX Runtime / OpenCV inference directly on the player without storing camera frames or biometric identifiers.

## Features
- **Permissions (`plugin.json`):** `ai.vision.anonymous`, `events.emit`, `storage.kv`.
- **Zero-Frame Edge Processing:** Extracts aggregated anonymous headcount, zone dwell metrics, and coarse age-band/engagement telemetry in memory without persisting video streams or facial embeddings.
- **Proof-of-Play & Trigger Integration:** Emits `WhySignage` SDK sensor events for audience-aware playlist metrics and local storage telemetry.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees, camera caps, or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Privacy & Regulatory Compliance:**
   - **Data Controller Responsibility (GDPR / ePrivacy / EU AI Act):** Even though raw video frames and biometric identifiers are neither stored nor transmitted by this plugin, the deploying organization acts as Data Controller whenever an optical sensor/camera operates in a public or workplace space.
   - **Mandatory Transparency Notices:** Operators are solely responsible for posting visible camera/analytics privacy notices, determining lawful basis / DPIA requirements under local data-protection law, and complying with EU AI Act transparency rules.
   - **Strict Prohibition on Biometric Identification:** This plugin must **never** be modified or combined with facial recognition, unique individual re-identification, emotion/special-category profiling, or covert employee surveillance.
