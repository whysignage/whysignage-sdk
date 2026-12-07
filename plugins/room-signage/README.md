# `room-signage` (`com.whysignage.room-signage`)

ICS/CalDAV meeting room status signage evaluating real-time Free/Busy transitions offline from local clock + 24h signed timeline and QR instant booking.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `room-signage:ics_standard` | Unlocked | `starter` | Standard ICS/CalDAV 24h timeline with offline local-clock Free/Busy state. |
| `room-signage:qr_instant_book` | Unlocked | `business` | QR 15/30/60m instant booking and privacy title masking. |
