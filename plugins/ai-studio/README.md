# AI Creative Studio (`com.whysignage.ai-studio`)

Official BYO-subscription / BYO-API / Local-GPU AI image studio plugin for WhySignage:

- **Compliant Provider Connections**: Admin-managed vault (`ChaCha20-Poly1305`) for OpenAI (Platform API & Official OAuth), Google Cloud Vertex AI (OAuth 2.0 PKCE / Service Account JSON), Google AI Studio (Gemini/Imagen API Key), Microsoft Azure OpenAI (API Key / Entra ID), Black Forest Labs FLUX, Ideogram v3, Recraft v3, Stability AI, OpenRouter, and self-hosted Local AI (`ComfyUI` / `A1111` / `LiteLLM`).
- **Digital Signage Canvas Adaptation**: Text-to-Image & Image-to-Image (from uploaded files or existing CAS Media Library assets) across `16:9`, `9:16`, `1:1`, `4:3`, `3:4`, `21:9`, and `32:9` formats with 1-click Playlist insertion.

## License
- **Plugin Software License:** Released under the **MIT License** ([`../../LICENSE`](../../LICENSE)), matching `"license": "MIT"` in [`plugin.json`](./plugin.json).
- **Open-Core Platform Boundary:** Runs inside `whysignage-core`, `whysignage-player`, and `whysignage-web-player`, which are licensed under **GNU AGPLv3** or the **WhySignage Commercial License** ([`../../COMMERCIAL-LICENSE.md`](../../COMMERCIAL-LICENSE.md)).
- **Trademark Exclusion:** The **WhySignage** name, logos, and `/brand/` visual assets are excluded from the MIT License — see [`../../TRADEMARK.md`](../../TRADEMARK.md).

## Conditions of Use
1. **Self-Hosted vs. WhySignage Cloud:**
   - **Self-Hosted (`whysignage-core` AGPLv3):** 100% free and unlocked with zero AI credit markups or platform surcharges.
   - **WhySignage Cloud / Managed Plans:** Subject to the applicable WhySignage Cloud plan terms and Advixy, S.L. B2B Terms of Service ([`https://whysignage.com/legal/terms/`](https://whysignage.com/legal/terms/)).
2. **Warranty & Liability ("AS IS"):** Provided `"AS IS"`, without warranty of any kind, under the terms of [`../../LICENSE`](../../LICENSE).
3. **Plugin-Specific Conditions, BYO AI Providers & Copyright Compliance:**
   - **BYO Account / API / Local-GPU Responsibility:** WhySignage does not sell or intermediate AI generation credits. Administrators must hold valid commercial API keys, OAuth seats, or local infrastructure permissions under each connected provider's Terms of Service and Acceptable Use Policy (OpenAI, Google Cloud Vertex AI, Google AI Studio, Microsoft Azure OpenAI, Black Forest Labs FLUX, Ideogram v3, Recraft v3, Stability AI, OpenRouter, or self-hosted `ComfyUI` / `A1111` / `LiteLLM`) and are solely responsible for all upstream usage billing and rate limits.
   - **Intellectual Property & Likeness Clearance:** Operators are solely responsible for ensuring prompts, reference images (Image-to-Image), and generated outputs do not infringe third-party copyrights, trademarks, publicity/likeness rights, or content-safety laws.
   - **AI Transparency Disclosures:** Deploying organizations are responsible for any synthetic/AI-generated media labeling or provenance disclosures mandated by applicable regulations (including the EU AI Act).
