# Home Assistant MQTT Auto-Discovery (`com.whysignage.home-assistant`)

Bidirectional **Home Assistant MQTT Auto-Discovery** integration for WhySignage (`v2.28+`), exposing player status, backlight brightness, screen capture metadata, HDMI/CEC controls, playlist switching, and automation triggers over MQTT.

## Features
- **Permissions (`plugin.json`):** `network.http`, `events.emit`, `playlist.switch`, `storage.kv`, `mqtt.publish`.
- **Automatic Entity Registration:** Publishes standard Home Assistant MQTT discovery payloads for rapid dashboard telemetry and smart-building automation.
- **Playlist & Display Actuation:** Allows authorized building automations (occupancy, daylight hours, opening/closing hours) to adjust signage playlists or display state.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Security & Safety:**
   - **MQTT & Network Security:** Intended for private LAN or VPN deployments with TLS encryption and authenticated MQTT ACLs. Operators are solely responsible for securing MQTT brokers and Home Assistant instances against unauthorized command injection.
   - **Third-Party Software:** Home Assistant (Apache-2.0) and third-party MQTT brokers are independent projects governed by their respective licenses.
   - **No Safety-Critical Actuation:** Never tie fire doors, emergency lighting, alarms, medical hardware, or hazardous physical machinery to unattended signage or MQTT playlist automations.

### Configurazione sicura

Configurare la destinazione nel pannello del plugin: gli eventi non possono
cambiare URL, broker, topic o credenziali. Il bridge inoltra esclusivamente
`device_online`, `device_offline` e la richiesta esplicita `ha.sync`, con i
soli campi operativi previsti. Un webhook con bearer token richiede HTTPS.
Per MQTT con TLS usare un broker `mqtts://`; una sottoscrizione con wildcard
non è un topic di pubblicazione e viene sostituita dal topic di stato
configurato per l’entità.

Le versioni precedenti potevano copiare token ed eventi nei KV del plugin:
ruotare le credenziali eventualmente usate con quelle versioni e rimuovere
le copie storiche secondo la procedura del server. Il pannello non rimostra
il token salvato; un campo vuoto durante una modifica non invia un nuovo token.
