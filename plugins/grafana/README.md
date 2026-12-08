# Grafana Live KPI Kiosk Embed (`com.whysignage.grafana`)

Live **Grafana KPI & observability dashboard kiosk** plugin for WhySignage (`v2.28+`), supporting Grafana kiosk mode (`&kiosk`), server-side token authentication, controlled refresh intervals, and multilingual UI framing.

## Features
- **Permissions (`plugin.json`):** `network.http`, `storage.kv`, `locale.set`.
- **Authenticated Server-Side Fetching:** Avoids exposing long-lived Grafana API tokens or viewer credentials directly in player HTML/DOM.
- **Kiosk Framing:** Cleanly renders operational NOC, manufacturing, SRE, and business metrics dashboards on large screens and video walls.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Grafana Licensing & Security:**
   - **Upstream Grafana Terms:** Grafana Labs software (AGPLv3, Grafana Enterprise, or Grafana Cloud) is separate third-party software; operators must hold valid rights, viewer seats, and embedding permissions (`allow_embedding`) under their Grafana license and organization security policy.
   - **Least-Privilege Tokens & Data Classification:** Use dedicated Viewer-only Grafana Service Account tokens and ensure unattended wallboards do not display personally identifiable information (PII), secrets, customer data, or security-sensitive host details in publicly accessible areas.
