import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

function loadJson(relPath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relPath), 'utf8')) as Record<string, unknown>;
}

describe('Phase 3 SDK schemas and official plugin manifests', () => {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  const pluginSchema = loadJson('schemas/plugin.schema.json');
  const registrySchema = loadJson('schemas/registry.schema.json');
  const wayfinderSchema = loadJson('schemas/wayfinder.schema.json');

  const validatePlugin = ajv.compile(pluginSchema);
  const validateRegistry = ajv.compile(registrySchema);
  const validateWayfinder = ajv.compile(wayfinderSchema);

  const officialPluginDirs = [
    'wayfinder',
    'home-assistant',
    'wordpress',
    'nextcloud',
    'n8n',
    'grafana',
    'caldav',
    'radio-granellik',
  ];

  it.each(officialPluginDirs)('validates plugins/%s/plugin.json against plugin.schema.json', (dir) => {
    const manifest = loadJson(`plugins/${dir}/plugin.json`);
    const ok = validatePlugin(manifest);
    expect(validatePlugin.errors).toBeNull();
    expect(ok).toBe(true);
  });

  it('validates examples/registry.json with all official plugins against registry & plugin schemas', () => {
    const registry = loadJson('examples/registry.json') as {
      plugins: Array<{ manifest: Record<string, unknown> }>;
    };
    const ok = validateRegistry(registry);
    expect(validateRegistry.errors).toBeNull();
    expect(ok).toBe(true);
    expect(registry.plugins.length).toBeGreaterThanOrEqual(10);

    for (const entry of registry.plugins) {
      const mOk = validatePlugin(entry.manifest);
      expect(validatePlugin.errors).toBeNull();
      expect(mOk).toBe(true);
    }
  });

  it('validates multi-floor wayfinder graph against wayfinder.schema.json', () => {
    const sampleBuilding = {
      id: 'bldg-hq',
      name: 'Sede Centrale',
      default_locale: 'it',
      updated_at_utc: '2026-11-26T14:00:00Z',
      floors: [
        { id: 'f0', level: 0, label: 'Piano Terra', width_m: 60, height_m: 40 },
        { id: 'f1', level: 1, label: 'Primo Piano', width_m: 60, height_m: 40 },
      ],
      nodes: [
        { id: 'n-kiosk', floor_id: 'f0', x: 5, y: 20, kind: 'kiosk', accessible: true, label: 'Ingresso' },
        { id: 'n-stairs', floor_id: 'f0', x: 25, y: 20, kind: 'stairs', accessible: false },
        { id: 'n-elev0', floor_id: 'f0', x: 25, y: 30, kind: 'elevator', accessible: true },
        { id: 'n-elev1', floor_id: 'f1', x: 25, y: 30, kind: 'elevator', accessible: true },
        { id: 'n-room', floor_id: 'f1', x: 45, y: 30, kind: 'poi', accessible: true, label: 'Sala A' },
      ],
      edges: [
        { id: 'e1', from_node_id: 'n-kiosk', to_node_id: 'n-elev0', distance_m: 22.3, accessible: true, bidirectional: true, kind: 'walk' },
        { id: 'e2', from_node_id: 'n-elev0', to_node_id: 'n-elev1', distance_m: 4.0, accessible: true, bidirectional: true, kind: 'elevator' },
        { id: 'e3', from_node_id: 'n-elev1', to_node_id: 'n-room', distance_m: 20.0, accessible: true, bidirectional: true, kind: 'walk' },
      ],
      pois: [
        {
          id: 'poi-sala-a',
          node_id: 'n-room',
          floor_id: 'f1',
          name: 'Sala Riunioni A',
          category: 'meeting',
          keywords: ['meeting', 'a'],
          i18n_names: { it: 'Sala Riunioni A', en: 'Meeting Room A' },
        },
      ],
    };

    const ok = validateWayfinder(sampleBuilding);
    expect(validateWayfinder.errors).toBeNull();
    expect(ok).toBe(true);
  });
});
