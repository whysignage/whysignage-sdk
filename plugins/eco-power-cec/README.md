# `eco-power-cec` (`com.whysignage.eco-power-cec`)

Hardware-aware HDMI-CEC / DDC-CI power scheduling, astronomical NOAA sunset dimming, transparent blackout fallback, and fleet ESG carbon savings reports.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy Mode / Pro Mode** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `eco-power-cec:schedule_and_dimming` | Unlocked | `starter` | Scheduled power ON/OFF via HDMI-CEC / DDC-CI or blackout fallback plus astronomical sunset dimming. |
| `eco-power-cec:esg_carbon_report` | Unlocked | `business` | Fleet-wide ESG energy savings dashboard with kWh, cost, and CO2 avoided CSV/report export. |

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
   - **Hardware Capabilities & Fallback:** Native display standby and backlight control require compatible hardware interfaces (Linux/Android HDMI-CEC or desktop DDC/CI). Where unsupported (e.g., browser PWAs or restricted Smart TVs), WhySignage automatically falls back to a dark `#000000` screen blackout overlay without blocking playback.
   - **ESG Calculations:** Estimated kWh, EUR/cost, and CO₂ avoided metrics rely on configured panel wattage and grid emission factors and should be audited before regulatory ESG filing.
