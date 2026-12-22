# Weather Pro (`com.whysignage.weather-widget`)

Commercial-friendly weather signage plugin with server-side caching, 5 responsive layouts and 14 localized languages (including `ar`/`he` RTL):

- **Free Commercial Providers**: MET Norway (CC BY 4.0 / NLOD), DWD Bright Sky, NOAA/NWS.
- **BYO External API Keys**: OpenWeatherMap, WeatherAPI.com, Tomorrow.io, Open-Meteo Commercial / Self-Hosted, AccuWeather, Visual Crossing.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked across all layouts, stations, and locales.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Weather Open-Data Attribution & BYO APIs:**
   - **Commercially Free Weather Providers (Attribution & Caching Required):** Built-in commercial-friendly sources require keeping visible attribution, identifying requests with a valid `User-Agent`, and respecting server-side TTL caching: **MET Norway** (`api.met.no`, **CC BY 4.0 / NLOD**), **DWD Bright Sky** (`api.brightsky.dev`, **CC BY 4.0**), and **NOAA / NWS** (`api.weather.gov`, US Public Domain).
   - **BYO Commercial Subscriptions (`Open-Meteo` & Paid Providers):** Connecting **OpenWeatherMap**, **WeatherAPI.com**, **Tomorrow.io**, **AccuWeather**, **Visual Crossing**, or **Open-Meteo** in commercial signage requires the operator's own valid commercial API key/plan (note: Open-Meteo's free public API endpoint is restricted to non-commercial use only; commercial deployments must use a paid Open-Meteo Commercial plan or a self-hosted instance).
   - **Not Official Civil-Defense Alerts:** Weather displays are informational only and do not substitute for official government meteorological warnings.
