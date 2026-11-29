import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { WhySignageClient, WhySignageError } from '../src/index';
import type { BridgeMessage, BridgeTransport } from '../src/types';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

class CaptureTransport implements BridgeTransport {
  readonly kind = 'native' as const;
  readonly calls: Array<{ message: BridgeMessage; deeplinkUri?: string }> = [];

  async send(message: BridgeMessage, deeplinkUri?: string): Promise<unknown> {
    this.calls.push({ message, deeplinkUri });
    return { ok: true };
  }
}

describe('v2.25 SDK HTTP/Videowall APIs and schema closure', () => {
  it('validates http.fetch permissions, URL schemes, and dispatches network.http', async () => {
    const transport = new CaptureTransport();
    const client = new WhySignageClient({ transport, permissions: ['network.http', 'videowall.sync'] });

    await expect(client.http.fetch('javascript:alert(1)')).rejects.toThrow(WhySignageError);
    await expect(client.http.fetch('file:///etc/passwd')).rejects.toThrow(WhySignageError);

    await client.http.fetch('https://api.example.com/status', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: '{"ping":true}',
    });
    expect(transport.calls[0].message.action).toBe('network.http');
    expect(transport.calls[0].message.payload).toMatchObject({
      url: 'https://api.example.com/status',
      method: 'POST',
      body: '{"ping":true}',
    });
    expect(transport.calls[0].deeplinkUri).toContain('whysignage://network/http?');

    const denied = new WhySignageClient({ transport, permissions: [] });
    await expect(denied.http.fetch('https://api.example.com/status')).rejects.toThrow(WhySignageError);
    await expect(denied.videowall.syncStatus()).rejects.toThrow(WhySignageError);
  });

  it('dispatches videowall.syncStatus with group, role, and driftMs', async () => {
    const transport = new CaptureTransport();
    const client = new WhySignageClient({
      transport,
      context: { deviceId: 'wall-01', zoneId: 'main' },
    });

    await client.videowall.syncStatus({ groupId: 'lobby-wall', role: 'master', driftMs: 1.5 });
    expect(transport.calls[0].message.action).toBe('videowall.sync');
    expect(transport.calls[0].message.payload).toMatchObject({
      device_id: 'wall-01',
      group_id: 'lobby-wall',
      role: 'master',
      drift_ms: 1.5,
    });
    expect(transport.calls[0].deeplinkUri).toContain('whysignage://videowall/sync?');
  });

  it('validates v2.25 manifest transitions, template zone overrides, crops, and wayfinder SVG fields', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);

    const manifestSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas', 'manifest.schema.json'), 'utf8')
    );
    const wayfinderSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas', 'wayfinder.schema.json'), 'utf8')
    );

    const validateManifest = ajv.compile(manifestSchema);
    const manifestOk = validateManifest({
      version: 2,
      manifest_id: 'man-225',
      workspace_id: 'ws-225',
      device_id: 'dev-225',
      issued_at_utc: '2026-11-29T12:00:00Z',
      template: {
        id: 'tpl-1',
        name: 'Default',
        width: 1920,
        height: 1080,
        zones: [
          {
            id: 'z-1',
            name: 'Main',
            x: 0,
            y: 0,
            w: 1,
            h: 1,
            z_index: 1,
            audio_enabled: true,
            volume: 80,
            interactive: false,
            playlist_id: 'pl-1',
          },
        ],
      },
      playlists: [
        {
          id: 'pl-1',
          name: 'Main',
          sync_enabled: true,
          epoch_anchor_ms: 1767225600000,
          items: [
            {
              id: 'item-1',
              type: 'image',
              duration_ms: 10000,
              order: 0,
              transition: 'cube',
            },
          ],
        },
      ],
      assets: [],
      zone_overrides: [
        {
          id: 'ovr-1',
          zone_id: 'z-1',
          type: 'template',
          template_id: 'tpl-emergency',
          start_time_utc: '2026-11-29T00:00:00Z',
          end_time_utc: '2026-11-30T00:00:00Z',
          priority: 1,
        },
      ],
      display_outputs: [
        {
          id: 'out-1',
          crop_x: 0.5,
          crop_y: 0,
          crop_w: 0.5,
          crop_h: 1.0,
        },
      ],
    });
    expect(manifestOk, JSON.stringify(validateManifest.errors)).toBe(true);

    const validateWayfinder = ajv.compile(wayfinderSchema);
    const wayfinderOk = validateWayfinder({
      id: 'bldg-1',
      name: 'HQ',
      floors: [
        {
          id: 'f-0',
          level: 0,
          label: 'Piano Terra',
          width_m: 40,
          height_m: 25,
          svg_markup: '<svg viewBox="0 0 100 100"></svg>',
          svg_url: '/assets/floor0.svg',
          map_asset_id: 'asset-floor-0',
        },
      ],
      nodes: [
        { id: 'n-1', floor_id: 'f-0', x: 1, y: 1, kind: 'entrance', accessible: true },
      ],
      edges: [],
      pois: [],
    });
    expect(wayfinderOk, JSON.stringify(validateWayfinder.errors)).toBe(true);
  });
});
