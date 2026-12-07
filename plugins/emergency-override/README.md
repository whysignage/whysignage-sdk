# `emergency-override` (`com.whysignage.emergency-override`)

Priority 999 full-fleet emergency screen and Radio In-Store mute override via double-confirm dashboard trigger, HMAC-SHA256 webhook, CAP XML, or MQTT.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `emergency-override:manual_and_webhook` | Unlocked | `starter` | Double-confirm manual emergency trigger and HMAC webhook. |
| `emergency-override:cap_mqtt_multizone` | Unlocked | `business` | CAP XML/ATOM feeds, MQTT broker routing, multi-zone targeting, and audit logs. |
