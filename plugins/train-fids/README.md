# Train Station FIDS & Solari Split-Flap (`com.whysignage.train-fids`)

Official railway departures and arrivals monitor plugin for **WhySignage** (`whysignage-core >= v2.39`), tailored for hotels, reception lobbies, coworking hubs, and transit venues.

## Commercially Free Open-Data Sources
- **Switzerland & Cross-Border EuroCity/TGV (`swiss_opendata`)**: `opentransportdata.swiss` / `transport.opendata.ch` (free commercial use with attribution + TTL cache; covers `Zürich HB`, `Genève`, `Basel SBB`, `Lugano`, `Milano Centrale`, `Como S. Giovanni`, `Domodossola`).
- **Finland (`digitraffic_fi`)**: Fintraffic Digitraffic (`rata.digitraffic.fi`, **CC BY 4.0**).
- **Belgium (`irail_be`)**: iRail / NMBS-SNCB (`api.irail.be`, **CC BY 4.0**).
- **Norway (`entur_no`)**: Entur Journey Planner v3 (**NLOD**).
- **BYO Encrypted Connectors & Custom Feeds**: SNCF Navitia, Deutsche Bahn Timetables, NS Portal, and SSRF-protected Custom JSON / GTFS-RT-JSON feeds, plus manual hotel-shuttle entries and an offline deterministic simulator.
- **Offline-First & PQC v2**: Snapshots are SHA-256 verified and embedded inside signed device manifests (`Kind: train_fids`) with `localStorage` widget fallback.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `train-fids:base` | Unlocked | `starter` | Free commercial Swiss/FI/BE/NO open-data rail boards, manual hotel shuttles, and modern rail themes. |
| `train-fids:pro_connectors_and_solari` | Unlocked | `business` | Solari Split-Flap 3D animations with optional flap click sound and vaulted BYO SNCF/DB/NS/GTFS-RT-JSON connectors. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`, including free commercial open-data rail feeds, Solari Split-Flap UI, and BYO connectors) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `base`, `business` for `pro_connectors_and_solari`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Railway Open-Data Licenses & Passenger Notice:**
   - **Commercially Free Open-Data Attribution:** Using bundled public rail adapters requires preserving upstream attribution and respecting server-side TTL caching / fair-use limits:
     - **Switzerland (`swiss_opendata`):** `opentransportdata.swiss` / `transport.opendata.ch` (commercial use permitted with attribution).
     - **Finland (`digitraffic_fi`):** Fintraffic Digitraffic (`rata.digitraffic.fi`, **CC BY 4.0**).
     - **Belgium (`irail_be`):** iRail / NMBS-SNCB (`api.irail.be`, **CC BY 4.0**).
     - **Norway (`entur_no`):** Entur Journey Planner v3 (**NLOD** — Norwegian Licence for Open Government Data).
   - **BYO Transit Connectors & No Scraping:** Optional connectors (SNCF Navitia, Deutsche Bahn Timetables, NS Portal, Custom GTFS-RT-JSON feeds) require valid operator API keys/authorizations under each rail authority's Terms of Service. Unauthorized scraping of restricted rail portals is strictly prohibited.
   - **Informational Display Only:** Displayed train departures, platforms, and delay notices are hospitality/traveler aids only; passengers must verify official railway station boards and announcements.
