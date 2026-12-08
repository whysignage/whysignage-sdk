# `scan-and-check` (`com.whysignage.scan-and-check`)

USB HID barcode wedge & NFC price checker with sub-20ms offline SKU lookup (up to 25,000 SKUs), vaulted live ERP webhook proxy, and scan analytics.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy Mode / Pro Mode** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `scan-and-check:offline_catalog` | Unlocked | `business` | USB HID barcode & NFC price checker with sub-20ms offline catalog lookup up to 25,000 SKUs. |
| `scan-and-check:erp_webhook_and_analytics` | Unlocked | `enterprise / addon_scan_and_check` | Vaulted live ERP/POS stock webhook proxy, cross-sell suggestions, and unpurchased scan analytics. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions & Compliance:**
   - **Hardware Requirements & Fallback:** Dedicated USB HID keyboard-wedge barcode scanners or NFC readers provide instantaneous walk-up lookup; displays without HID input capability receive a non-blocking `USB_HID_UNAVAILABLE` warning and can still serve promotional signage or QR price-check links.
   - **Pricing & ERP Accuracy:** Retailers remain responsible for displayed consumer prices, promotions, and tax compliance.
