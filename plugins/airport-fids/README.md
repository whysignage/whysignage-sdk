# Airport FIDS & Solari Split-Flap (`com.whysignage.airport-fids`)

Official Flight Information Display System (FIDS) plugin tailored for airport hotels, lounges, car rentals and concierges:

- **Solari Udine Split-Flap Board**: Rotating split-flap character tiles (`prefers-reduced-motion` aware) + optional Web Audio mechanical click, alongside Modern FIDS and Hotel Concierge layouts.
- **Commercial-Friendly Feeds**: Avinor XML (43 Norwegian airports), Custom JSON/XML feed, Manual Hotel Shuttle rows + Demo Simulator, and BYO external API key adapters (AeroDataBox, AviationStack, FlightAware, AirLabs, Schiphol).

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen caps.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Aviation Data Licensing & Operational Disclaimer:**
   - **Commercially Free Open Feed Attribution (`Avinor XML`):** Use of Avinor's open airport flight data (43 Norwegian airports) requires preserving provider attribution and respecting server-side TTL caching and fair-use request intervals.
   - **BYO External APIs & No Unauthorized Scraping:** Global live airport feeds require the operator's own valid commercial subscription/API key (AeroDataBox, AviationStack, FlightAware, AirLabs, Schiphol) or an explicitly authorized Custom JSON/XML feed under each provider's Terms of Service. Unauthorized scraping of airline, GDS, or airport web portals is strictly prohibited.
   - **Informational Display Only:** Displayed flight schedules, gates, and delay indicators are informational hospitality/passenger aids only; travelers must always rely on official airport terminal monitors and airline boarding announcements.
