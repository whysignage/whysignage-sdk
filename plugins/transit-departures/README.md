# `transit-departures` (`com.whysignage.transit-departures`)

Urban public transit departure boards from GTFS Static ZIP and GTFS-RT feeds filtered by device coordinates, walking-time cutoff, and automatic static fallback.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy Mode / Pro Mode** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `transit-departures:gtfs_standard` | Unlocked | `starter` | GTFS Static + GTFS-RT transit board filtered by device coordinates and radius up to 8 lines. |
| `transit-departures:multi_stop_and_alerts` | Unlocked | `business` | Multi-stop transit aggregation, official route color badges, walking-time cutoff, and disruption alerts. |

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
   - **GTFS & Open Transit Feeds:** Operators must respect upstream transit authority licenses (e.g., CC BY, ODbL, or municipal open-data attribution) when polling GTFS Static ZIP and GTFS-RT endpoints.
   - **No Schedule Guarantee:** Real-time predictions fall back automatically to cached static GTFS timetables when upstream GTFS-RT feeds are unreachable; operators remain responsible for venue disclaimer text.
