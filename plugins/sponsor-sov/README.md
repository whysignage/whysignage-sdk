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

> `sponsor-sov:client_portal_and_pdf` is also available via add-on key `addon_dooh_sponsor` on eligible cloud plans (`default_self_hosted: true`).

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)). Proprietary enterprise DOOH OpenRTB / VAST 2.0-4.x backfill and server-side SoV pacing modules are licensed separately in `whysignage-plugins-pro`.
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features in this MIT plugin (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`business` for `basic_tagging`, `enterprise` or `addon_dooh_sponsor` for `client_portal_and_pdf`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, DOOH Contracts & Advertiser Reporting:**
   - **Operator Commercial Responsibility:** Network operators are solely responsible for sponsor insertion orders, Proof-of-Play billing SLAs, creative regulatory/IP clearance, and competitor-separation commitments.
   - **Client Portal Tokens:** Protect and revoke tokenized advertiser report links (`/sponsor/{token}` or CSV/PDF exports) appropriately when advertiser campaigns conclude.
