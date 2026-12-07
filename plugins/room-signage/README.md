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

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `ics_standard`, `business` for `qr_instant_book`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Calendar Privacy & Room Access:**
   - **Calendar Authorization & Masking:** Operators must possess authorization to sync corporate ICS/CalDAV room feeds and are advised to enable privacy title masking on shared-corridor displays to avoid exposing confidential meeting subjects or organizer PII.
   - **Ad-Hoc Booking Scope:** Organizations are responsible for controlling access to QR instant-booking endpoints (`15/30/60m`) and honoring upstream calendar server terms.
