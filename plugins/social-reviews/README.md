# `social-reviews` (`com.whysignage.social-reviews`)

Displays curated 4-5 star customer reviews from Places/JSON/CSV feeds with moderation queue, keyword filters, average score badge, and offline review QR.

## Easy Mode vs Pro Mode Settings
- Declared inside [`plugin.json`](./plugin.json) via `settings_schema[]` (`tier_ui: "easy" | "pro"`).
- [`dashboard/index.html`](./dashboard/index.html) exposes an immediate **Easy / Pro** switcher.
- [`widget/index.html`](./widget/index.html) runs 100% offline-first with `localStorage` fallback and core SHA-256 verification.

## Entitlements Matrix
| Feature Key | Self-Hosted | Min Cloud Tier | Description |
| :--- | :---: | :---: | :--- |
| `social-reviews:manual_and_feed` | Unlocked | `starter` | 4-5 star feed/manual reviews (up to 20) plus offline CTA QR code. |
| `social-reviews:auto_sync_and_moderation` | Unlocked | `business` | Scheduled multi-location sync, moderation workflow, and aggregate badge. |

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** All features (`default_self_hosted: true`) are unlocked free of charge.
   - **WhySignage Cloud / Managed Plans:** Gated declaratively per [`plugin.json`](./plugin.json) (`starter` for `manual_and_feed`, `business` for `auto_sync_and_moderation`) under Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Review Platform Terms & Consumer Law:**
   - **Authorized APIs & No Scraping:** Operators must source reviews via authorized platform APIs/official exports (Google Business Profile / Places API, TripAdvisor, Trustpilot, etc.) under each provider's branding and attribution guidelines; unauthorized scraping is prohibited.
   - **Consumer Protection & Honesty Rules:** Filtering or moderating star ratings for showcase screens must remain truthful and non-misleading in accordance with applicable consumer-protection statutes (e.g., EU Omnibus Directive 2019/2161, FTC Endorsement Guides). Never fabricate, alter quotes, or misrepresent aggregate ratings.
   - **Reviewer Privacy (GDPR):** Honor reviewer anonymity preferences and erasure requests where displayed names or avatars constitute personal data.
