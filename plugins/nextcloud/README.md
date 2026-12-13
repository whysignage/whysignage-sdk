# Nextcloud WebDAV Folder Sync (`com.whysignage.nextcloud`)

Automated **Nextcloud / WebDAV shared-folder media sync** plugin for WhySignage (`v2.28+`), continuously ingesting approved images, videos, and assets directly into WhySignage's SHA-256 content-addressable storage (CAS).

## Features
- **Permissions (`plugin.json`):** `network.http`, `storage.kv`, `events.emit`, `media.ingest`.
- **Content-Addressable Ingestion:** Hashes and deduplicates synced files into `whysignage-core`'s media library for offline-verified player delivery.
- **Team-Friendly Publishing:** Lets local store or marketing teams drop signage creatives into governed Nextcloud folders without needing full signage admin access.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Content Rights & Credential Hygiene:**
   - **Authorized Media & Copyright Clearance:** Operators are solely responsible for ensuring all files synced from Nextcloud/WebDAV folders are legally cleared (copyright, model releases, music/video rights) for public commercial display.
   - **Least-Privilege WebDAV Access:** Always bind the plugin to dedicated read-only Nextcloud App Passwords and restrict synced folders to reviewed signage assets to prevent accidental or unauthorized content publication.
   - **Upstream Server Terms:** Use of Nextcloud servers (AGPLv3 / Nextcloud Enterprise) is governed by the operator's infrastructure policies and Nextcloud's license.

### Configurazione sicura

Usare un endpoint WebDAV HTTPS impostato nel pannello e, se necessario, una
password applicativa con privilegi minimi. Il plugin esegue PROPFIND solo per
una sincronizzazione esplicita e importa solo i riferimenti della stessa
origine e della cartella configurata, fino a 32 file per passaggio. URL,
cartella e credenziali non vengono accettati dall'evento; lo stato riporta
conteggi, non nomi dei file o corpo della risposta. L’import effettivo è
soggetto all’autorizzazione e alla politica di rete dell’host Core.
Ruotare le credenziali che erano memorizzate nei KV delle versioni precedenti.
