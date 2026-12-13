# n8n & Node-RED Webhook Triggers (`com.whysignage.n8n`)

Signed **bidirectional webhook integration** for **n8n** and **Node-RED** workflows (`v2.28+`), featuring `HMAC-SHA256` request verification, replay protection, playlist switching, template loading, and touch/event forwarding.

## Features
- **Permissions (`plugin.json`):** `events.emit`, `playlist.switch`, `template.load`, `network.http`, `storage.kv`.
- **HMAC-SHA256 Signed Triggers:** Validates incoming automation calls and prevents replay attacks across multi-site signage deployments.
- **Touch & Kiosk Webhooks:** Forwards interactive display events to external workflow engines for CRM, ticketing, or ERP orchestration.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or workflow caps.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Automation Hygiene & Third-Party Terms:**
   - **Webhook Security & SSRF Controls:** Operators are responsible for rotating HMAC secrets, restricting outbound webhook destinations to trusted internal/HTTPS endpoints, enforcing rate limits, and sanitizing downstream template/playlist payloads.
   - **Third-Party Automation Licenses:** Self-hosted or cloud **n8n** (Sustainable Use License / Enterprise) and **Node-RED** (Apache-2.0) remain governed by their own licenses and commercial terms.
   - **PII Minimization:** Avoid transmitting unmasked personal data through public kiosk event webhooks without appropriate encryption, GDPR legal basis, and data-retention controls.

### Configurazione sicura

Le consegne richiedono un endpoint HTTPS e un segreto HMAC configurato nel
pannello. Il filtro predefinito è `trigger_fired`; specificare gli eventi
consentiti per nome, separati da virgola. Il corpo è limitato a metadati
operativi documentati dal contratto del plugin, non al payload originale.
L’evento non può modificare URL o segreto. Ruotare le credenziali che erano
memorizzate nei KV delle versioni precedenti e rimuovere le copie storiche
secondo la procedura del server.
