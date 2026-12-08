# Wayfinder Multi-Floor & Mobile QR (`com.whysignage.wayfinder`)

Interactive **multi-floor digital wayfinding** plugin for WhySignage (`v2.28+`), featuring A* shortest-path routing, step-free accessibility (`PMR` / elevator) filtering, multilingual UI switching, and QR handoff to mobile PWA directions.

## Features
- **Permissions (`plugin.json`):** `wayfinder.open`, `locale.set`, `events.emit`, `storage.kv`.
- **Multi-Floor Graph Routing:** Computes accessible vs. standard paths across floors and buildings validated against `schemas/wayfinder.schema.json`.
- **Mobile QR Handoff:** Allows visitors at a lobby totem to scan a QR code and carry the turn-by-turn route map directly on their phone.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or kiosk limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Accessibility & Safety Disclaimers:**
   - **Floorplan & Accessibility Accuracy:** Venue operators are solely responsible for maintaining up-to-date architectural maps, POI locations, elevator outages, and verified step-free (`PMR`) routing metadata.
   - **Not Emergency Evacuation Signage:** Interactive wayfinding kiosks are general orientation aids only and do **not** replace legally mandated physical fire-exit signage, tactile/Braille statutory signage, or emergency evacuation plans.
