import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pluginsRoot = path.resolve(__dirname, '../../../plugins');

const BLOCK2_SLUGS = [
  'eco-power-cec',
  'internal-comms-bridge',
  'auto-localizer',
  'transit-departures',
  'smart-web-clipper',
  'scan-and-check',
  'programmatic-dooh',
  'smart-hours-duty',
] as const;

const ALL_14_LOCALES = ['it', 'en', 'es', 'fr', 'de', 'pt-PT', 'pt-BR', 'pl', 'ru', 'zh', 'hi', 'ja', 'ar', 'he'] as const;

describe('v2.44 Block-2 14-language widgets & manifests i18n', () => {
  it('includes complete 14-language LABELS, RTL direction handling, and locale.set support across all 8 Block-2 widgets', () => {
    for (const slug of BLOCK2_SLUGS) {
      const html = fs.readFileSync(path.join(pluginsRoot, slug, 'widget/index.html'), 'utf8');
      for (const loc of ALL_14_LOCALES) {
        const hasKey = html.includes(`${loc}:`) || html.includes(`'${loc}':`);
        expect(hasKey, `${slug} widget missing locale ${loc}`).toBe(true);
      }
      expect(html, `${slug} widget must handle RTL for ar/he`).toContain("'rtl'");
      expect(html, `${slug} widget must include CJK font fallback`).toContain('Hiragino Sans');
      expect(html, `${slug} widget must declare locale.set permission`).toContain('locale.set');

      const dash = fs.readFileSync(path.join(pluginsRoot, slug, 'dashboard/index.html'), 'utf8');
      expect(dash, `${slug} dashboard missing Japanese label`).toContain('日本語');
      expect(dash, `${slug} dashboard missing locale persistence`).toContain(`${slug}.locale`);

      const manifest = JSON.parse(fs.readFileSync(path.join(pluginsRoot, slug, 'plugin.json'), 'utf8')) as {
        permissions: string[];
        settings_schema: Array<{ key: string; options?: string[] }>;
      };
      expect(manifest.permissions).toContain('locale.set');
      const localeField = manifest.settings_schema.find((f) => f.key === 'locale');
      expect(localeField?.options).toEqual([...ALL_14_LOCALES]);
    }
  });

  it('localizes smart-hours-duty, eco-power-cec, scan-and-check, and internal-comms-bridge key labels in Italian and Japanese', () => {
    const hours = fs.readFileSync(path.join(pluginsRoot, 'smart-hours-duty/widget/index.html'), 'utf8');
    expect(hours).toContain('CHIUSO');
    expect(hours).toContain('Di turno ora');
    expect(hours).toContain('営業時間のご案内');
    expect(hours).toContain('閉店');

    const eco = fs.readFileSync(path.join(pluginsRoot, 'eco-power-cec/widget/index.html'), 'utf8');
    expect(eco).toContain('RIDUZIONE NOTTURNA');
    expect(eco).toContain('夜間減光');
    expect(eco).toContain('sunrise_local');

    const ecoManifest = JSON.parse(fs.readFileSync(path.join(pluginsRoot, 'eco-power-cec/plugin.json'), 'utf8')) as {
      settings_schema: Array<{ key: string }>;
    };
    expect(ecoManifest.settings_schema.some((f) => f.key === 'timezone')).toBe(true);

    const scan = fs.readFileSync(path.join(pluginsRoot, 'scan-and-check/widget/index.html'), 'utf8');
    expect(scan).toContain('Scansiona Codice a Barre');
    expect(scan).toContain('バーコードをスキャン');

    const comms = fs.readFileSync(path.join(pluginsRoot, 'internal-comms-bridge/widget/index.html'), 'utf8');
    expect(comms).toContain('Comunicazioni Aziendali');
    expect(comms).toContain('承認済みのお知らせはありません');
  });
});
