# Smart Queue & QR Ticket (`com.whysignage.queue`)

Official MIT-licensed queue management widget, dashboard integration, and ultra-secure web/app advance booking module for **WhySignage** (`whysignage-core >= v2.40`).

## Features
- **QR Code Mobile Check-In:** Connects directly to `whysignage-core` public endpoints (`/api/v1/public/queue/{slug}/state`, `/qr.svg`, SSE `/stream`) with rotating anti-abuse HMAC QR support.
- **Ultra-Secure Web & App Advance Booking (`v2.40`):**
  - Day & Time Window (*fascia oraria*) or Exact Time (*orario preciso*) scheduling driven by admin weekly calendars and holiday/closure exceptions.
  - Strict clickjacking/origin defense (`Content-Security-Policy: frame-ancestors 'self' <allowed-origins>`, strict CORS), AES-256-GCM vaulted HMAC app/embed tokens (`X-WhySignage-Embed-Token`), stateless challenge + honeypot + rate limiting, transactional anti-double-booking, and 1-click prioritized queue check-in (`/queue/book/{slug}`, `/queue/appointment/{token}`).
- **Fullscreen & Compact Display Modes:** Live now-serving spotlight, recent calls history, waiting overview, Web Audio chime, and optional TTS announcements.
- **14 Languages + RTL Support:** Supports `it`, `en`, `es`, `fr`, `de`, `pt-PT`, `pt-BR`, `pl`, `ru`, `zh`, `hi`, `ja`, `ar` (RTL), and `he` (RTL).
