import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { WhySignageClient } from '../src/index';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

describe('v2.28.0 @whysignage/sdk native RPC, storage.list, network.http, ai.reportPresence & videowall.syncStatus', () => {
  it('routes storage CRUD + list, http.fetch, network.http, ai.reportPresence & videowall.syncStatus via WhySignageBridge', async () => {
    const kv = new Map<string, string>();
    const calls: Array<{ action: string; payload: Record<string, unknown> }> = [];
    const win: Record<string, unknown> = {
      WhySignageBridge: {
        postMessage: (raw: string) => {
          const msg = JSON.parse(raw) as {
            requestId?: string;
            action?: string;
            params?: Record<string, unknown>;
            payload?: Record<string, unknown>;
          };
          const action = msg.action ?? '';
          const payload = msg.params ?? msg.payload ?? {};
          calls.push({ action, payload });
          const resolveFn = win.__wsBridgeResolve as
            | ((id: string, err: unknown, res: unknown) => void)
            | undefined;
          if (!msg.requestId || !resolveFn) return;
          let result: unknown = { ok: true, action };
          if (action === 'storage.set') {
            kv.set(String(payload.key ?? ''), String(payload.value ?? ''));
            result = true;
          } else if (action === 'storage.get') {
            result = kv.get(String(payload.key ?? '')) ?? null;
          } else if (action === 'storage.list') {
            result = Array.from(kv.keys()).sort();
          } else if (action === 'storage.remove') {
            kv.delete(String(payload.key ?? ''));
            result = true;
          } else if (action === 'storage.clear') {
            kv.clear();
            result = true;
          } else if (action === 'videowall.syncStatus') {
            result = { group_id: 'vw-1', role: 'master', drift_ms: 4 };
          }
          queueMicrotask(() => resolveFn(msg.requestId!, null, result));
        },
      },
    };
    const prevWindow = (globalThis as Record<string, unknown>).window;
    (globalThis as Record<string, unknown>).window = win;

    try {
      const client = new WhySignageClient();
      expect(client.version).toBe('2.28.0');
      client.init({
        permissions: [
          'storage.kv',
          'network.http',
          'ai.vision.anonymous',
          'videowall.sync',
          'mqtt.publish',
          'media.ingest',
          'sensors.emit',
        ],
      });

      await client.storage.set('alpha', 'one');
      await client.storage.set('beta', 'two');
      expect(await client.storage.get('alpha')).toBe('one');
      expect(await client.storage.list()).toEqual(['alpha', 'beta']);
      await client.storage.remove('alpha');
      expect(await client.storage.list()).toEqual(['beta']);
      await client.storage.clear();
      expect(await client.storage.get('beta')).toBeNull();

      const httpRes = (await client.network.http({
        url: 'https://api.example.com/status',
        method: 'GET',
      })) as { action: string };
      expect(httpRes.action).toBe('http.fetch');

      const vwQuery = (await client.videowall.syncStatus()) as {
        group_id: string;
        role: string;
        drift_ms: number;
      };
      expect(vwQuery).toEqual({ group_id: 'vw-1', role: 'master', drift_ms: 4 });

      const vwPush = await client.videowall.syncStatus({
        groupId: 'vw-1',
        role: 'slave',
        driftMs: 12,
      });
      expect(vwPush).toMatchObject({ dispatched: true, transport: 'native' });

      const aiRes = await client.ai.reportPresence(7, 2400, { zoneId: 'zone-lobby' });
      expect(aiRes).toMatchObject({ dispatched: true, transport: 'native' });

      const recordedActions = calls.map((c) => c.action);
      expect(recordedActions).toContain('storage.list');
      expect(recordedActions).toContain('http.fetch');
      expect(recordedActions).toContain('videowall.syncStatus');
      expect(recordedActions).toContain('ai.vision.anonymous');
    } finally {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  });

  it('validates v2.28.0 plugin.schema.json permissions and manifest.schema.json zone styling & targeting', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);

    const pluginSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas', 'plugin.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const validatePlugin = ajv.compile(pluginSchema);
    const pluginManifest = {
      id: 'com.whysignage.v228-test',
      name: 'v2.28 Test Plugin',
      version: '2.28.0',
      description: 'Validates extended v2.28 permissions',
      author: 'WhySignage',
      license: 'MIT',
      min_core_version: '0.4.0',
      categories: ['utilities'],
      permissions: ['mqtt.publish', 'media.ingest', 'sensors.emit'],
      layers: {
        client_widget: {
          entrypoint: 'widget/index.html',
          offline_bundle: true,
          sdk_version: '2.28.0',
        },
      },
    };
    expect(validatePlugin(pluginManifest)).toBe(true);
    expect(validatePlugin.errors).toBeNull();

    const manifestSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas', 'manifest.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const validateManifest = ajv.compile(manifestSchema);
    const manifestSample = {
      version: 1,
      manifest_id: 'man-v228',
      workspace_id: 'ws-001',
      device_id: 'dev-001',
      issued_at_utc: '2026-11-30T08:00:00Z',
      template: {
        id: 'tpl-v228',
        name: 'Styled Zones',
        width: 1920,
        height: 1080,
        zones: [
          {
            id: 'z-1',
            name: 'Hero',
            x: 0,
            y: 0,
            w: 1,
            h: 1,
            z_index: 1,
            audio_enabled: false,
            volume: 0,
            interactive: false,
            playlist_id: 'pl-1',
            fit: 'cover',
            display_fit: 'contain',
            border_radius: 12,
            border_width: 2,
            border_color: '#38bdf8',
            opacity: 0.95,
          },
        ],
      },
      zone_overrides: [
        {
          id: 'ov-1',
          zone_id: 'z-1',
          type: 'alert',
          start_time_utc: '2026-11-30T08:00:00Z',
          end_time_utc: '2026-11-30T09:00:00Z',
          priority: 4,
          target_device_ids: ['dev-001'],
          target_tag_expr: 'floor:1 && building:hq',
        },
      ],
      playlists: [],
      assets: [],
    };
    expect(validateManifest(manifestSample)).toBe(true);
    expect(validateManifest.errors).toBeNull();
  });
});
