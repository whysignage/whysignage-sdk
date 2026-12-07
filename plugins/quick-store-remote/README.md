# `quick-store-remote` (`com.whysignage.quick-store-remote`)

Lightweight PIN-protected mobile PWA (/r/{token}) for instant storefront display overrides with anti-brute-force lockout (5 attempts / 15 min) and auto-return timer.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `quick-store-remote:basic_presets` | Unlocked | `starter` | Up to 3 quick presets with auto-return timer and 4-6 digit PIN protection. |
| `quick-store-remote:custom_cards_and_multi_pin` | Unlocked | `business` | Unlimited cards, free-text override, and multi-PIN staff audit log. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `basic_presets`, `business` for `custom_cards_and_multi_pin`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Staff Access & Storefront Compliance:**
   - **PIN Governance & Access Control:** Store managers are responsible for assigning individual staff PINs, revoking access upon staff turnover, and restricting mobile remote links (`/r/{token}`) to trusted personnel.
   - **Promotional & Consumer Law Compliance:** Operators remain solely responsible for consumer-protection accuracy (flash prices, offer end times, mandatory exclusions) of staff-triggered storefront messages.
