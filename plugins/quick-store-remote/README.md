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
