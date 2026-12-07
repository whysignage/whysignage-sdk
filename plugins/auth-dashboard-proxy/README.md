# `auth-dashboard-proxy` (`com.whysignage.auth-dashboard-proxy`)

Server-side AES-256-GCM credential vault and HMAC-signed reverse proxy for Grafana, Power BI, Looker, and internal dashboards with snapshot fallback.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `auth-dashboard-proxy:header_token` | Unlocked | `business` | Bearer, API Key, and Basic Auth reverse proxy with X-Frame-Options stripping. |
| `auth-dashboard-proxy:headless_snapshot_sso` | Unlocked | `enterprise` | Snapshot fallback for SSO/legacy Smart TV displays. |
