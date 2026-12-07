# Smart Queue & QR Ticket (`com.whysignage.queue`)

Official MIT-licensed queue management widget and dashboard integration for **WhySignage** (`whysignage-core >= v2.32`).

## Features
- **QR Code Mobile Check-In:** Connects directly to `whysignage-core` public endpoints (`/api/v1/public/queue/{slug}/state`, `/qr.svg`, SSE `/stream`) with rotating anti-abuse HMAC QR support.
- **Fullscreen & Compact Display Modes:** Live now-serving spotlight, recent calls history, waiting overview, Web Audio chime, and optional TTS announcements.
- **14 Languages + RTL Support:** Supports `it`, `en`, `es`, `fr`, `de`, `pt-PT`, `pt-BR`, `pl`, `ru`, `zh`, `hi`, `ja`, `ar` (RTL), and `he` (RTL).
