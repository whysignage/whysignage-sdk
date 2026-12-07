import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { WhySignageClient } from '../src/index';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

describe('v2.26.0 SDK parity, dashboard config bridges, schemas, and real WASM plugins', () => {
  it('exposes v2.26.0 kv alias, remove/clear storage, and WhySignageBridge __wsBridgeResolve', async () => {
    const store = new Map<string, string>();
    const posted: string[] = [];
    const win: Record<string, unknown> = {
      localStorage: {
        get length() {
          return store.size;
        },
        key: (idx: number) => Array.from(store.keys())[idx] ?? null,
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
      WhySignageBridge: {
        postMessage: (raw: string) => {
          posted.push(raw);
          const msg = JSON.parse(raw) as { requestId?: string; action?: string };
          const resolveFn = win.__wsBridgeResolve as ((id: string, err: unknown, res: unknown) => void) | undefined;
          if (msg.requestId && resolveFn) {
            queueMicrotask(() => resolveFn(msg.requestId!, null, { active: true, source: msg.action }));
          }
        },
      },
    };
    const prevWindow = (globalThis as Record<string, unknown>).window;
    (globalThis as Record<string, unknown>).window = win;

    try {
      const client = new WhySignageClient();
      expect(client.version).toBe('2.28.0');
      await client.kv.set('k1', 'v1');
      expect(await client.storage.get('k1')).toBe('v1');
      await client.kv.remove('k1');
      expect(await client.kv.get('k1')).toBeNull();
      await client.kv.set('k2', 'v2');
      await client.kv.clear();
      expect(await client.kv.get('k2')).toBeNull();

      const aiState = await client.ai.getTelemetry();
      expect(aiState).toEqual({ active: true, source: 'ai.getTelemetry' });
      const sensorState = await client.sensors.getState();
      expect(sensorState).toEqual({ active: true, source: 'sensors.getState' });
      expect(posted.length).toBeGreaterThanOrEqual(4);
    } finally {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  });

  it('implements request_config/plugin_config/save_config + nonce across all plugin dashboards', () => {
    const dashboardFiles = [
      'plugins/home-assistant/dashboard/index.html',
      'plugins/nextcloud/dashboard/index.html',
      'plugins/wayfinder/dashboard/index.html',
      'plugins/n8n/dashboard/index.html',
      'plugins/caldav/dashboard/index.html',
      'plugins/grafana/dashboard/index.html',
      'plugins/radio-granellik/dashboard/index.html',
      'examples/hello-ticker/dashboard/config.html',
    ];
    for (const rel of dashboardFiles) {
      const html = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
      expect(html).toContain('whysignage:request_config');
      expect(html).toContain('whysignage:plugin_config');
      expect(html).toContain('whysignage:save_config');
      expect(html).toContain('nonce');
    }
  });

  it('includes real ICS parsing in caldav widget, refresh timer in grafana, and RTL/dynamic loader in wayfinder', () => {
    const caldavHtml = fs.readFileSync(path.join(repoRoot, 'plugins/caldav/widget/index.html'), 'utf8');
    expect(caldavHtml).toContain('BEGIN:VEVENT');
    expect(caldavHtml).toContain('DTSTART');
    expect(caldavHtml).toContain('DTEND');
    expect(caldavHtml).toContain('SUMMARY');

    const grafanaHtml = fs.readFileSync(path.join(repoRoot, 'plugins/grafana/widget/index.html'), 'utf8');
    expect(grafanaHtml).toContain('grafana.refresh_sec');
    expect(grafanaHtml).toContain('/api/v1/device/auth-proxy/');

    const wfHtml = fs.readFileSync(path.join(repoRoot, 'plugins/wayfinder/widget/index.html'), 'utf8');
    expect(wfHtml).toContain('wayfinder.pois_json');
    expect(wfHtml).toContain("document.documentElement.dir");
  });

  it('validates v2.26 schema extensions edge_cache_token, time_mode, and svg_data', () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(ajv);

    const manifestSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/manifest.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const validateManifest = ajv.compile(manifestSchema);
    const validManifest = {
      version: 1,
      manifest_id: 'man-226',
      workspace_id: 'ws-1',
      device_id: 'dev-1',
      issued_at_utc: '2026-11-29T12:00:00Z',
      template: { id: 't1', name: 'Main', width: 1920, height: 1080, zones: [] },
      playlists: [],
      assets: [],
      device_config: {
        edge_cache_url: 'http://127.0.0.1:8095',
        edge_cache_token: 'edge-token-226',
      },
      template_schedules: [
        {
          id: 'ts-1',
          name: 'Morning',
          template_id: 't1',
          start_hhmm: '08:00',
          end_hhmm: '12:00',
          time_mode: 'local',
          priority: 1,
          enabled: true,
        },
      ],
    };
    expect(validateManifest(validManifest)).toBe(true);

    const wfSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/wayfinder.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const validateWf = ajv.compile(wfSchema);
    const validWf = {
      id: 'b1',
      name: 'HQ',
      floors: [
        {
          id: 'f1',
          level: 0,
          label: 'Ground',
          width_m: 40,
          height_m: 30,
          svg_data: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        },
      ],
      nodes: [{ id: 'n1', floor_id: 'f1', x: 1, y: 1, kind: 'kiosk', accessible: true }],
      edges: [],
      pois: [],
    };
    expect(validateWf(validWf)).toBe(true);
  });

  it('ships compiled examples/hello-ticker/backend/plugin.wasm matching plugin.json sha256', () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'examples/hello-ticker/plugin.json'), 'utf8')
    ) as { layers: { backend_wasm: { entrypoint: string; sha256: string } } };
    const wasmBytes = fs.readFileSync(
      path.join(repoRoot, 'examples/hello-ticker', manifest.layers.backend_wasm.entrypoint)
    );
    expect(wasmBytes.subarray(0, 4).equals(Buffer.from([0x00, 0x61, 0x73, 0x6d]))).toBe(true);
    const digest = crypto.createHash('sha256').update(wasmBytes).digest('hex');
    expect(digest).toBe(manifest.layers.backend_wasm.sha256);
  });
});
