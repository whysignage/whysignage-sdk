# WordPress REST Headlines & Events (`com.whysignage.wordpress`)

News, announcements, and **event ticker / board** plugin for WhySignage (`v2.28+`), fetching articles, featured media, and categories from standard **WordPress REST API** (`/wp-json/wp/v2`) endpoints with offline local caching.

## Features
- **Permissions (`plugin.json`):** `network.http`, `storage.kv`, `events.emit`.
- **Zero-Plugin WP Compatibility:** Consumes built-in WordPress REST JSON endpoints (`posts`, `categories`, `media`) with configurable refresh TTL and offline cache continuity.
- **Clean Signage Formatting:** Strips unsafe HTML markup and renders high-contrast headlines, excerpts, and event cards suitable for distant viewing.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Content Rights & API Etiquette:**
   - **Authorized Feed Ownership & Copyright:** Operators may only display WordPress feeds they own or are explicitly licensed to republish on digital signage displays, preserving required author/media attributions and editorial accuracy.
   - **Credential Scoping & Rate Limits:** When connecting private/draft endpoints via Application Passwords, restrict credentials to a dedicated Subscriber/Read-Only user and configure sensible polling intervals to respect upstream site capacity and hosting Terms of Service.
