# Dynamic QR Hub (`com.whysignage.qr-hub`)

Official WhySignage Store plugin for **immutable dynamic shortlinks** (`/q/{code}`) where already-printed posters, flyers and screen QR overlays can switch destination anytime:

- **Target modes**: External URL + automatic UTM tags, WhySignage Content (`menu`, `queue`, `wayfinder`, `weather`, `airport`, `playlist`), Guest Wi-Fi portal (`WIFI:` QR), Lead/Contact Form (14 languages + CSV export), and Digital vCard (`.vcf`).
- **Backoffice modes**: Supports Easy Mode (3-step wizard) and Pro Mode (scan analytics, OS breakdown, lead conversion rate).

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with unlimited dynamic shortlinks, scans, and lead forms.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Privacy, Destinations & Wi-Fi Security:**
   - **Data Controller & Lead Consent (GDPR / ePrivacy):** Deploying organizations act as Data Controllers for scan telemetry and contact/lead forms; operators must present clear Privacy Policies, collect explicit opt-in consent for marketing communications, and fulfill data-deletion/retention rules.
   - **Destination Integrity:** Operators are strictly responsible for keeping dynamic `/q/{code}` redirect URLs free from phishing, malware, deceptive claims, or unauthorized third-party content.
   - **Guest Wi-Fi Isolation:** When publishing `WIFI:` QR codes, venue operators are responsible for wireless network segmentation (guest VLAN isolation), captive-portal legal notices, and password rotation.
