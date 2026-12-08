# `smart-web-clipper` (`com.whysignage.smart-web-clipper`)

SSRF-safe web snapshotter with Cookie-Banner Killer, CSS selector cropping, and Anti-404/monochrome entropy watchdog retaining the last valid capture.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy Mode / Pro Mode** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `smart-web-clipper:basic_snapshot` | Unlocked | `starter` | SSRF-safe web snapshotter with cookie-banner removal and anti-404/blank watchdog every 15 minutes. |
| `smart-web-clipper:css_crop_and_scripts` | Unlocked | `business` | Precision CSS selector cropping, custom CSS cleanup injection, and 1-minute refresh intervals. |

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
   - **Third-Party Content & ToS Compliance:** You may only clip and display websites or dashboards for which you hold authorization, license, or copyright permission, and in compliance with target website Terms of Service.
   - **SSRF & Watchdog Protection:** Target URLs are checked by `netguard` SSRF rules, and corrupt/404/Cloudflare error pages are discarded so screens retain the last verified snapshot.
