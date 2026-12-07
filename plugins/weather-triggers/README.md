# `weather-triggers` (`com.whysignage.weather-triggers`)

Contextual signage automation driven by geolocated weather_configs snapshots with AND/OR multi-condition matrices and anti-flapping hysteresis thresholds.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `weather-triggers:single_rule` | Unlocked | `starter` | Up to 2 active contextual weather rules per display. |
| `weather-triggers:advanced_matrix` | Unlocked | `business` | Unlimited AND/OR condition matrices with hysteresis and audit logs. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `single_rule`, `business` for `advanced_matrix`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Weather Feeds & Non-Safety Automation:**
   - **Inherited Weather Data Terms:** Trigger evaluation relies on configured `weather_configs` snapshots; operators must honor the upstream attribution, rate-limiting, and commercial-key rules documented in [`../weather-pro/README.md`](../weather-pro/README.md).
   - **Commercial/Informational Scope Only:** Weather-triggered playlist rules are designed for retail/contextual messaging (e.g., beverage promotions, umbrella alerts) and must **never** be used as a hazard-warning, flood/storm siren, or safety-critical control system.
