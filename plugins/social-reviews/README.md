# `social-reviews` (`com.whysignage.social-reviews`)

Displays curated 4-5 star customer reviews from Places/JSON/CSV feeds with moderation queue, keyword filters, average score badge, and offline review QR.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `social-reviews:manual_and_feed` | Unlocked | `starter` | 4-5 star feed/manual reviews (up to 20) plus offline CTA QR code. |
| `social-reviews:auto_sync_and_moderation` | Unlocked | `business` | Scheduled multi-location sync, moderation workflow, and aggregate badge. |
