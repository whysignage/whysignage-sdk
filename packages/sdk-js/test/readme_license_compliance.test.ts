import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

interface PluginManifest {
  id: string;
  name: string;
  license?: string;
  features?: Array<{ key: string; default_self_hosted?: boolean; min_cloud_tier?: string }>;
}

function discoverPluginDirs(): Array<{ group: 'plugins' | 'examples'; slug: string; dir: string }> {
  const results: Array<{ group: 'plugins' | 'examples'; slug: string; dir: string }> = [];
  for (const group of ['plugins', 'examples'] as const) {
    const base = path.join(repoRoot, group);
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(base, entry.name);
      if (fs.existsSync(path.join(dir, 'plugin.json'))) {
        results.push({ group, slug: entry.name, dir });
      }
    }
  }
  return results.sort((a, b) => `${a.group}/${a.slug}`.localeCompare(`${b.group}/${b.slug}`));
}

describe('All SDK & Store Plugin READMEs specify exact License and Conditions of Use', () => {
  const discovered = discoverPluginDirs();

  it('covers all 33 official Store plugins plus the reference example (34 total)', () => {
    const officialCount = discovered.filter((d) => d.group === 'plugins').length;
    const exampleCount = discovered.filter((d) => d.group === 'examples').length;
    expect(officialCount).toBe(33);
    expect(exampleCount).toBeGreaterThanOrEqual(1);
    expect(discovered.length).toBeGreaterThanOrEqual(34);
  });

  it('ensures every plugin has a README.md with matching license, Open-Core/Trademark links, and Conditions of Use', () => {
    for (const { group, slug, dir } of discovered) {
      const label = `${group}/${slug}`;
      const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8')) as PluginManifest;
      const readmePath = path.join(dir, 'README.md');
      expect(fs.existsSync(readmePath), `${label} is missing README.md`).toBe(true);

      const md = fs.readFileSync(readmePath, 'utf8');
      expect(md.trim().length, `${label}/README.md must not be empty`).toBeGreaterThan(250);
      expect(md, `${label}/README.md must state plugin ID ${manifest.id}`).toContain(manifest.id);

      const expectedLicense = manifest.license ?? 'MIT';
      expect(expectedLicense, `${label} manifest license`).toBe('MIT');
      expect(md, `${label}/README.md must contain ## License`).toMatch(/^## License$/m);
      expect(md, `${label}/README.md must declare MIT License`).toContain('MIT License');
      expect(md, `${label}/README.md must link ../../LICENSE`).toContain('../../LICENSE');
      expect(md, `${label}/README.md must link ../../COMMERCIAL-LICENSE.md`).toContain('../../COMMERCIAL-LICENSE.md');
      expect(md, `${label}/README.md must link ../../TRADEMARK.md`).toContain('../../TRADEMARK.md');

      expect(md, `${label}/README.md must contain ## Conditions of Use`).toMatch(/^## Conditions of Use$/m);
      expect(md, `${label}/README.md must distinguish Self-Hosted vs Cloud`).toContain('Self-Hosted');
      expect(md, `${label}/README.md must document WhySignage Cloud terms`).toContain('WhySignage Cloud');
      expect(md, `${label}/README.md must include MIT AS IS warranty notice`).toContain('AS IS');

      for (const feat of manifest.features ?? []) {
        expect(md, `${label}/README.md must reference declared feature ${feat.key}`).toContain(feat.key);
      }
    }
  });

  it('enforces brand spelling and plugin-specific regulatory/data disclaimers', () => {
    const radioMd = fs.readFileSync(path.join(repoRoot, 'plugins/radio-granellik/README.md'), 'utf8');
    expect(radioMd).toContain('Radio Granellìk');
    expect(radioMd).not.toMatch(/Radio Granellik\b/);
    expect(radioMd).not.toMatch(/Radio Granellì\s+k/);
    expect(radioMd).toMatch(/royalty-free/i);
    expect(radioMd).toMatch(/verify in (its|their) own country/i);
    expect(radioMd).not.toMatch(/\b(SIAE|SCF|SGAE)\b/i);

    const radioManifest = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'plugins/radio-granellik/plugin.json'), 'utf8')
    ) as { audio_source?: { legal_disclaimer?: string } };
    const manifestDisclaimer = radioManifest.audio_source?.legal_disclaimer ?? '';
    expect(manifestDisclaimer).toContain('royalty-free');
    expect(manifestDisclaimer).toContain('verify in their own country');
    expect(manifestDisclaimer).not.toMatch(/\b(SIAE|SCF|SGAE)\b/i);

    const radioDash = fs.readFileSync(
      path.join(repoRoot, 'plugins/radio-granellik/dashboard/index.html'),
      'utf8'
    );
    expect(radioDash).toContain('royalty free');
    expect(radioDash).toContain('verificare nella propria nazione');
    expect(radioDash).not.toMatch(/\b(SIAE|SCF|SGAE)\b/i);

    const exampleRegistry = fs.readFileSync(path.join(repoRoot, 'examples/registry.json'), 'utf8');
    expect(exampleRegistry).not.toMatch(/\b(SIAE|SCF|SGAE)\b/i);

    const rootMd = fs.readFileSync(path.join(repoRoot, 'README.md'), 'utf8');
    expect(rootMd).toContain('33 official MIT-licensed Store plugins');
    expect(rootMd).toContain('Radio Granellìk');
    expect(rootMd).not.toMatch(/Radio Granellik\b/);
    expect(rootMd).not.toMatch(/\b(SIAE|SCF|SGAE)\b/i);

    const emergencyMd = fs.readFileSync(path.join(repoRoot, 'plugins/emergency-override/README.md'), 'utf8');
    expect(emergencyMd).toContain('NOT');
    expect(emergencyMd).toContain('life-safety');

    const trainMd = fs.readFileSync(path.join(repoRoot, 'plugins/train-fids/README.md'), 'utf8');
    expect(trainMd).toContain('CC BY 4.0');
    expect(trainMd).toContain('NLOD');

    const weatherMd = fs.readFileSync(path.join(repoRoot, 'plugins/weather-pro/README.md'), 'utf8');
    expect(weatherMd).toContain('CC BY 4.0');
    expect(weatherMd).toContain('Open-Meteo');
  });
});
