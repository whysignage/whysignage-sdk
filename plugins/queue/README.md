# Smart Queue & QR Ticket (`com.whysignage.queue`)

Official MIT-licensed queue management widget, dashboard integration, and ultra-secure web/app advance booking module for **WhySignage** (`whysignage-core >= v2.40`).

## Features
- **QR Code Mobile Check-In:** Connects directly to `whysignage-core` public endpoints (`/api/v1/public/queue/{slug}/state`, `/qr.svg`, SSE `/stream`) with rotating anti-abuse HMAC QR support.
- **Ultra-Secure Web & App Advance Booking (`v2.40`):**
  - Day & Time Window (*fascia oraria*) or Exact Time (*orario preciso*) scheduling driven by admin weekly calendars and holiday/closure exceptions.
  - Strict clickjacking/origin defense (`Content-Security-Policy: frame-ancestors 'self' <allowed-origins>`, strict CORS), AES-256-GCM vaulted HMAC app/embed tokens (`X-WhySignage-Embed-Token`), stateless challenge + honeypot + rate limiting, transactional anti-double-booking, and 1-click prioritized queue check-in (`/queue/book/{slug}`, `/queue/appointment/{token}`).
- **Fullscreen & Compact Display Modes:** Live now-serving spotlight, recent calls history, waiting overview, Web Audio chime, and optional TTS announcements.
- **14 Languages + RTL Support:** Supports `it`, `en`, `es`, `fr`, `de`, `pt-PT`, `pt-BR`, `pl`, `ru`, `zh`, `hi`, `ja`, `ar` (RTL), and `he` (RTL).

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `queue:web_booking_basic` | Unlocked | `starter` | Standalone advance web booking link with day/slot picker and self-service check-in QR pass. |
| `queue:secure_app_embed_and_calendar` | Unlocked | `business` | Strict CSP frame-ancestors website embed, HMAC-signed app API tokens, holiday overrides, and CSV export. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`, including Walk-in QR Ticket, Web Advance Booking, Strict CSP `frame-ancestors` Embeds, and HMAC App Tokens) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `web_booking_basic`, `business` for `secure_app_embed_and_calendar`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Security & Visitor Data Privacy:**
   - **Data Controller Responsibility (GDPR):** Organizations collecting visitor names, emails, phone numbers, or booking notes act as Data Controllers and must publish a privacy notice, define retention schedules, and avoid displaying full names or sensitive medical/service details on public waiting-room screens (use anonymous ticket codes).
   - **Embed Origin & Token Hygiene:** Administrators must maintain tight `frame-ancestors` origin allowlists for third-party website embeds and safeguard/rotate vaulted HMAC embed tokens (`X-WhySignage-Embed-Token`) used by mobile/web applications.
