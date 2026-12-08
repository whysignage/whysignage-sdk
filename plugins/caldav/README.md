# CalDAV / ICS Meeting Room Display (`com.whysignage.caldav`)

Standard **CalDAV and iCalendar (`.ics`) room schedule display** plugin for WhySignage (`v2.28+`), compatible with Nextcloud, SOGo, Radicale, Baïkal, Apple Calendar Server, Microsoft Exchange ICS, and Google Calendar private ICS feeds.

## Features
- **Permissions (`plugin.json`):** `network.http`, `storage.kv`, `locale.set`, `events.emit`.
- **Real-Time Room Status:** Displays Free/Occupied state, current meeting progress, upcoming reservations, and offline local-clock continuity from cached `.ics` feeds.
- **Standards-Compliant:** Connects over authenticated CalDAV or tokenized HTTPS `.ics` endpoints without proprietary vendor lock-in.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or room-screen caps.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Credentials & Privacy:**
   - **Authorized Calendar Access:** Operators may only connect CalDAV/ICS feeds they own or are explicitly authorized by their organization to display, using dedicated read-only service accounts or scoped secret ICS URLs.
   - **Privacy & Title Masking:** Public corridor and lobby displays can expose sensitive internal subject lines or attendee identities. Operators are responsible for configuring calendar visibility rules or privacy masking in compliance with corporate confidentiality and GDPR policies.
   - **Upstream Provider Terms:** Use of hosted calendar backends remains subject to the respective provider's Terms of Service and rate limits.
