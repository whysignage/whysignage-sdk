# `internal-comms-bridge` (`com.whysignage.internal-comms-bridge`)

Publish corporate announcements from Slack/Teams HMAC webhooks, RSS, and vaulted SharePoint feeds with emoji triggers, moderation queue, and hashtag screen-group routing.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy Mode / Pro Mode** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `internal-comms-bridge:webhook_single_channel` | Unlocked | `business` | Single Slack/Teams webhook channel or RSS intranet feed publishing offline-verified HTML5 slides. |
| `internal-comms-bridge:moderation_and_sharepoint` | Unlocked | `enterprise` | Moderation approval queue, vaulted SharePoint/Graph API polling, and hashtag screen-group routing. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions & Compliance:**
   - **Upstream Workplace Platforms:** Connecting Slack, Microsoft Teams, or SharePoint Online / Microsoft Graph API requires valid tenant authorization and compliance with your organization’s data retention and workplace privacy policies.
   - **Secret Vaulting & PII:** Webhook HMAC secrets and bearer tokens remain AES-256-GCM encrypted in `whysignage-core` and are never distributed to screen players.
