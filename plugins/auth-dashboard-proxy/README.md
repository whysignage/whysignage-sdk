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

> `auth-dashboard-proxy:headless_snapshot_sso` is also available via add-on key `addon_auth_proxy` on eligible cloud plans (`default_self_hosted: true`).

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)). Proprietary enterprise authweb helpers reside separately in `whysignage-plugins-pro`.
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`business` for `header_token`, `enterprise` or `addon_auth_proxy` for `headless_snapshot_sso`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Dashboard Authorization & Security:**
   - **Third-Party SaaS/BI Licensing & Terms:** Administrators must hold valid commercial viewer seats and embedding/display rights for every proxied dashboard (Grafana, Power BI, Looker, Metabase, Tableau, Datadog, etc.) under the upstream vendor's Terms of Service.
   - **Credential & Data Protection:** Operators are responsible for rotating vaulted server-side credentials regularly, scoping tokens to read-only least privilege, and ensuring confidential corporate KPIs or PII are not displayed on unattended public monitors.

## Player compatibility

The MIT-licensed client widget is the exact multilingual catalog asset from
WhySignage Core v2.54.18 (commit d4340c02dbc2155168bc4ab33789e4d8ffc0767c).
Core uses the HTML digest in addition to the official package signature and
device authorization to issue and renew workspace-scoped snapshot access.
Keep the HTML byte-for-byte identical, including the Core SDK script reference.
Coordinate renderer changes with the Core catalog and the package regression test.

Dashboard Proxy 2.38.2 requires Core 2.54.10 or later. Upgrade Core before
installing this package. Earlier releases recognize a different renderer.
