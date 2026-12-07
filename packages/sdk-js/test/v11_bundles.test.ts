import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(__dirname, '..', '..', '..');
const plugins = [
  'wayfinder',
  'home-assistant',
  'wordpress',
  'nextcloud',
  'n8n',
  'grafana',
  'caldav',
  'ai-audience-counter',
  'ai-voice-kiosk',
  'radio-granellik',
];

describe('v1.1.0 official plugin bundles and WASM guest SHA-256 parity', () => {
  it.each(plugins)('verifies all declared entrypoints and WASM magic/sha256 for %s', (dir) => {
    const pluginDir = path.join(repoRoot, 'plugins', dir);
    const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, 'plugin.json'), 'utf8')) as {
      layers: {
        client_widget?: { entrypoint: string };
        dashboard_ui?: { entrypoint: string };
        backend_wasm?: { entrypoint: string; sha256: string };
      };
    };

    if (manifest.layers.client_widget) {
      const p = path.join(pluginDir, manifest.layers.client_widget.entrypoint);
      expect(fs.existsSync(p)).toBe(true);
    }
    if (manifest.layers.dashboard_ui) {
      const p = path.join(pluginDir, manifest.layers.dashboard_ui.entrypoint);
      expect(fs.existsSync(p)).toBe(true);
    }
    if (manifest.layers.backend_wasm) {
      const p = path.join(pluginDir, manifest.layers.backend_wasm.entrypoint);
      expect(fs.existsSync(p)).toBe(true);
      const raw = fs.readFileSync(p);
      // Verify WebAssembly magic header \0asm
      expect(raw.subarray(0, 4).equals(Buffer.from([0x00, 0x61, 0x73, 0x6d]))).toBe(true);
      const digest = crypto.createHash('sha256').update(raw).digest('hex');
      expect(digest).toBe(manifest.layers.backend_wasm.sha256);
    }
  });
});
