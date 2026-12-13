import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { WhySignageClient } from '../src/index';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

describe('v2.43 SDK getConfig & Block-2 Widget Audit Fixes', () => {
  it('supports getConfig(), setConfig(), init({ config }), and query param hydration', () => {
    const fakeWin = {
      location: { search: '?slide_slug=lobby-it&rotation_sec=12' },
      __WHYSIGNAGE_CONFIG__: { server_url: 'https://cms.example.com' },
      addEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
    const origWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = fakeWin;
    try {
      const client = new WhySignageClient({
        config: { hours_slug: 'farmacia-centro' },
      });
      expect(client.getConfig()).toEqual({
        slide_slug: 'lobby-it',
        rotation_sec: '12',
        server_url: 'https://cms.example.com',
        hours_slug: 'farmacia-centro',
      });
      client.setConfig({ eco_slug: 'store-1' });
      expect(client.getConfig().eco_slug).toBe('store-1');
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
  });

  it('forwards whysignage:plugin_config and whysignage:barcode_scanned postMessages to listeners', () => {
    const listeners: Record<string, Array<(ev: unknown) => void>> = {};
    const parent = {};
    const fakeWin = {
      parent,
      location: { search: '', origin: 'https://widgets.example.test' },
      addEventListener: (ev: string, fn: (e: unknown) => void) => {
        listeners[ev] = listeners[ev] || [];
        listeners[ev].push(fn);
      },
      dispatchEvent: vi.fn(),
    };
    const origWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = fakeWin;
    try {
      const client = new WhySignageClient({ trustedParentOrigin: 'https://player.example.test' });
      const onCfg = vi.fn();
      const onScan = vi.fn();
      client.on('config', onCfg);
      client.events.on('barcode_scanned', onScan);

      for (const fn of listeners.message || []) {
        fn({ source: parent, origin: 'https://player.example.test', data: { type: 'whysignage:plugin_config', config: { board_slug: 'duomo' } } });
        fn({ source: parent, origin: 'https://player.example.test', data: { type: 'whysignage:barcode_scanned', payload: { barcode: '8001120001234' } } });
      }
      expect(client.getConfig().board_slug).toBe('duomo');
      expect(onCfg).toHaveBeenCalledWith({ board_slug: 'duomo' });
      expect(onScan).toHaveBeenCalledWith({ barcode: '8001120001234' });
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
  });

  it('ensures all 8 Block-2 widgets implement auto-refresh and interactive features (no static placeholders)', () => {
    const checks: Array<{ slug: string; mustContain: string[] }> = [
      { slug: 'eco-power-cec', mustContain: ['setInterval', '/status', 'eco-gauge', 'total_kwh_saved'] },
      { slug: 'internal-comms-bridge', mustContain: ['setInterval', 'theme_preset', 'corporate_light', 'executive_blue'] },
      { slug: 'auto-localizer', mustContain: ['setInterval', 'rotation_sec', 'active_override_locale', 'orderedLocales'] },
      { slug: 'transit-departures', mustContain: ['setInterval', 'computeLiveMinutes', 'tr-alerts', 'route_color'] },
      { slug: 'smart-web-clipper', mustContain: ['setInterval', 'refresh_interval_min', 'snapshot_sha256'] },
      { slug: 'scan-and-check', mustContain: ['setInterval', 'NDEFReader', 'barcode_scanned', 'related_products'] },
      { slug: 'programmatic-dooh', mustContain: ['setInterval', '/creative', '/impression', '<video'] },
      { slug: 'smart-hours-duty', mustContain: ['setInterval', 'upcoming_shifts', 'offline_qr_svg', 'playlist.switch'] },
    ];

    for (const c of checks) {
      const html = fs.readFileSync(path.join(repoRoot, 'plugins', c.slug, 'widget/index.html'), 'utf8');
      expect(html).toContain('getConfig()');
      for (const token of c.mustContain) {
        expect(html).toContain(token);
      }
    }
  });
});
