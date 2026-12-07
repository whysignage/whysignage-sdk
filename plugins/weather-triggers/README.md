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
