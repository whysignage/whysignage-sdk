# `programmatic-dooh` (`com.whysignage.programmatic-dooh`)

Opportunistic VAST 4.x / programmatic ad-network backfill with dynamic player macro expansion, IAB category brand-safety blocklist, floor CPM guard, and Proof-of-Play reconciliation.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy Mode / Pro Mode** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `programmatic-dooh:vast_tag` | Unlocked | `enterprise / addon_programmatic_dooh` | Opportunistic VAST 4.x / OpenRTB backfill for unsold slots with IAB brand-safety filtering and Proof-of-Play reconciliation. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions & Compliance:**
   - **SSP / Ad Network Terms & Self-Hosted vs Cloud:** Operators connecting VAST 4.x DSP/SSP endpoints (e.g. Vistar, Broadsign Reach, Place Exchange) must abide by upstream exchange agreements, venue category restrictions, and privacy/GDPR notices.
   - **Open-Core Boundary:** Core VAST 4.x tag mediation runs unlocked in self-hosted `whysignage-core` and gated to `enterprise` / `addon_programmatic_dooh` on WhySignage Cloud; separate proprietary OpenRTB enterprise connectors reside in `whysignage-plugins-pro`.
