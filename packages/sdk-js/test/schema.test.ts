import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

function readJson(relPath: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
}

describe('JSON Schemas', () => {
  it('validates examples/hello-ticker/plugin.json against plugin.schema.json', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = readJson('schemas/plugin.schema.json') as Record<string, unknown>;
    const pluginManifest = readJson('examples/hello-ticker/plugin.json');
    const validate = ajv.compile(schema);
    const ok = validate(pluginManifest);
    expect(validate.errors).toBeNull();
    expect(ok).toBe(true);
  });

  it('validates a canonical device manifest against manifest.schema.json', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = readJson('schemas/manifest.schema.json') as Record<string, unknown>;
    const validate = ajv.compile(schema);
    const sample = {
      version: 1,
      manifest_id: 'man-001',
      workspace_id: 'ws-001',
      device_id: 'dev-001',
      issued_at_utc: '2026-11-26T12:00:00Z',
      template: {
        id: 'tpl-001',
        name: 'Default 16:9',
        width: 1920,
        height: 1080,
        zones: [
          {
            id: 'main',
            name: 'Main Video',
            x: 0,
            y: 0,
            w: 1,
            h: 1,
            z_index: 1,
            audio_enabled: true,
            volume: 80,
            interactive: false,
            playlist_id: 'pl-001',
          },
        ],
      },
      playlists: [
        {
          id: 'pl-001',
          name: 'Loop',
          sync_enabled: true,
          epoch_anchor_ms: 1767225600000,
          items: [
            {
              id: 'item-1',
              media_id: 'med-1',
              type: 'video',
              duration_ms: 15000,
              order: 0,
            },
          ],
        },
      ],
      assets: [
        {
          id: 'med-1',
          filename: 'promo.mp4',
          mime_type: 'video/mp4',
          size_bytes: 1048576,
          duration_ms: 15000,
          sha256_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          download_path: '/api/v1/device/blobs/e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        },
      ],
    };

    const ok = validate(sample);
    expect(validate.errors).toBeNull();
    expect(ok).toBe(true);
  });

  it('validates examples/registry.json against registry.schema.json', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = readJson('schemas/registry.schema.json') as Record<string, unknown>;
    const pluginSchema = readJson('schemas/plugin.schema.json') as Record<string, unknown>;
    const registry = readJson('examples/registry.json') as { plugins: Array<{ manifest: unknown }> };

    const validateReg = ajv.compile(schema);
    expect(validateReg(registry)).toBe(true);
    expect(validateReg.errors).toBeNull();

    const validatePlugin = ajv.compile(pluginSchema);
    for (const p of registry.plugins) {
      expect(validatePlugin(p.manifest)).toBe(true);
      expect(validatePlugin.errors).toBeNull();
    }
  });

  it('validates a v1.4.0 manifest with extra_templates, template_schedules, transitions and extended device_config', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = readJson('schemas/manifest.schema.json') as Record<string, unknown>;
    const validate = ajv.compile(schema);
    const sampleV14 = {
      version: 1,
      manifest_id: 'man-v14',
      workspace_id: 'ws-001',
      device_id: 'dev-001',
      issued_at_utc: '2026-11-26T12:00:00Z',
      device_config: {
        rotation_degrees: 0,
        master_volume: 90,
        bandwidth_kbps: 8000,
        screenshot_interval_sec: 120,
        resolution: '3840x2160',
        ntp_server: 'ntp.corp.local',
      },
      template: {
        id: 'tpl-base',
        name: 'Base',
        width: 1920,
        height: 1080,
        zones: [],
      },
      extra_templates: [
        {
          id: 'tpl-night',
          name: 'Night Mode',
          width: 3840,
          height: 2160,
          zones: [],
        },
      ],
      template_schedules: [
        {
          id: 'tsc-1',
          name: 'Night Switch',
          template_id: 'tpl-night',
          start_date: '2026-11-01',
          end_date: '2026-12-31',
          days_of_week: [1, 2, 3, 4, 5],
          start_hhmm: '19:00',
          end_hhmm: '23:59',
          priority: 2,
          enabled: true,
        },
      ],
      bandwidth_policy: {
        window_start_hhmm: '02:00',
        window_end_hhmm: '06:00',
        max_bytes_per_sec: 625000,
        bypass_for_emergency: true,
        pause_outside_window: true,
      },
      power_schedule: {
        enabled: true,
        wake_hhmm: '07:30',
        sleep_hhmm: '21:00',
        days_of_week: [1, 2, 3, 4, 5],
        default_input: 'HDMI1',
      },
      playlists: [
        {
          id: 'pl-1',
          name: 'Main Loop',
          sync_enabled: true,
          epoch_anchor_ms: 1767225600000,
          items: [
            {
              id: 'it-1',
              type: 'image',
              duration_ms: 8000,
              order: 0,
              transition: 'slide',
            },
          ],
        },
      ],
      assets: [],
    };
    const ok = validate(sampleV14);
    expect(validate.errors).toBeNull();
    expect(ok).toBe(true);
  });
});
