# `sheets-sync` (`com.whysignage.sheets-sync`)

Official Google Sheets, Excel XLSX and CSV live table sync with out-of-stock filtering, SHA-256 delta detection, conditional row highlighting, and offline cache.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `sheets-sync:base` | Unlocked | `starter` | Public CSV/Google Sheet sync up to 200 rows with out-of-stock filter. |
| `sheets-sync:private_oauth_and_rules` | Unlocked | `business` | Private token/OAuth feeds, conditional rules, and multi-slide pagination. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `base`, `business` for `private_oauth_and_rules`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Upstream Spreadsheet Quotas & Data Accuracy:**
   - **Provider Terms & Quotas:** Operators connecting Google Sheets, Microsoft 365 / Excel, Airtable, or private CSV endpoints must comply with upstream API rate limits, OAuth consent scopes, and Terms of Service.
   - **Data Rights & Confidentiality:** Operators are solely responsible for the accuracy of synced tables/pricing and must ensure personal data (PII) or confidential spreadsheet columns are excluded before publishing to screens.
