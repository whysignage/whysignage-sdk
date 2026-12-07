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
