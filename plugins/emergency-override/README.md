# `emergency-override` (`com.whysignage.emergency-override`)

Priority 999 full-fleet emergency screen and Radio In-Store mute override via double-confirm dashboard trigger, HMAC-SHA256 webhook, CAP XML, or MQTT.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `emergency-override:manual_and_webhook` | Unlocked | `starter` | Double-confirm manual emergency trigger and HMAC webhook. |
| `emergency-override:cap_mqtt_multizone` | Unlocked | `business` | CAP XML/ATOM feeds, MQTT broker routing, multi-zone targeting, and audit logs. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `manual_and_webhook`, `business` for `cap_mqtt_multizone`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions & Non-Life-Safety Disclaimer:**
   - **CRITICAL NON-LIFE-SAFETY DISCLAIMER:** This plugin is a supplementary informational/audio visual aid and is **NOT** a certified life-safety, fire-alarm (e.g., EN 54, UL 864), mass-notification compliance device, or primary emergency-evacuation system. Organizations must maintain independent certified primary life-safety infrastructure in accordance with local building and fire codes.
   - **Trust Boundary & Authorization:** Operators are solely responsible for validating CAP XML/ATOM feed authenticity, securing HMAC webhooks and MQTT broker ACLs, conducting periodic drills, and controlling who is authorized to issue overrides.
