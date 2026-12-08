# Local AI Voice Assistant (Whisper / Ollama) (`com.whysignage.ai-voice-kiosk`)

Offline **local AI voice assistant** for interactive WhySignage totems and kiosks (`v2.28+`), using local Whisper speech-to-text and Ollama LLM inference for Wayfinder routes, POI search, and multilingual UI switching without streaming microphone audio to third-party clouds.

## Features
- **Permissions (`plugin.json`):** `ai.voice.local`, `wayfinder.open`, `events.emit`, `locale.set`, `storage.kv`, `playlist.switch`.
- **Zero-Cloud Default:** Processes push-to-talk audio on-device or on a local LAN inference server for low-latency kiosk interaction.
- **Interactive Actions:** Triggers Wayfinder routes (`wayfinder.open`), language changes (`locale.set`), and contextual playlists (`playlist.switch`).

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with no license fees or screen limits.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, Third-Party Models & Privacy Compliance:**
   - **Microphone & Audio Privacy (GDPR / ePrivacy):** Operators are solely responsible for providing clear on-screen notices before microphone activation (push-to-talk recommended), disabling unintended continuous recording, and complying with local acoustic/voice privacy laws.
   - **Third-Party Model Weights & Runtimes:** Speech and language models executed locally (e.g., Whisper, Ollama, Llama, Mistral, Qwen) are governed by their respective upstream open-weight or commercial model licenses; operators must comply with any attribution, acceptable-use, or MAU restrictions of the chosen model weights.
   - **No Safety-Critical or Professional Advice:** Generative voice answers are informational aids only and must **not** be relied upon for medical, legal, financial, or emergency-evacuation instructions.
