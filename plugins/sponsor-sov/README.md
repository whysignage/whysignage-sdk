# `sponsor-sov` (`com.whysignage.sponsor-sov`)

Share-of-Voice DOOH advertiser monetization powered by Proof-of-Play telemetry with under-delivery alerts and tokenized CSV/printable PDF sponsor portals.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `sponsor-sov:basic_tagging` | Unlocked | `business` | Sponsor campaign tagging and internal Proof-of-Play dashboard counts. |
| `sponsor-sov:client_portal_and_pdf` | Unlocked | `enterprise` | White-label tokenized advertiser portal, CSV/PDF export, and delivery alerts. |
