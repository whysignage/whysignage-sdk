import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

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

describe('v2.41 Suite of 8 Advanced Enterprise SDK Plugins (Block 2)', () => {
  it('validates all 8 Block-2 plugin.json manifests against plugin.schema.json + Easy/Pro HTML + MIT READMEs', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/plugin.schema.json'), 'utf8'),
    ) as Record<string, unknown>;
    const validate = ajv.compile(schema);

    for (const slug of BLOCK2_SLUGS) {
      const pDir = path.join(repoRoot, 'plugins', slug);
      const manifest = JSON.parse(fs.readFileSync(path.join(pDir, 'plugin.json'), 'utf8')) as {
        id: string;
        license: string;
        features?: Array<{ key: string; default_self_hosted: boolean; min_cloud_tier: string }>;
        settings_schema?: Array<{ key: string; tier_ui: string }>;
      };

      const ok = validate(manifest);
      expect(validate.errors).toBeNull();
      expect(ok).toBe(true);
      expect(manifest.id).toBe(`com.whysignage.${slug}`);
      expect(manifest.license).toBe('MIT');
      expect(manifest.features?.length).toBeGreaterThanOrEqual(1);
      expect(manifest.features?.every((f) => f.default_self_hosted === true)).toBe(true);

      const tiers = new Set((manifest.settings_schema ?? []).map((s) => s.tier_ui));
      expect(tiers.has('easy')).toBe(true);
      expect(tiers.has('pro')).toBe(true);

      const dashHtml = fs.readFileSync(path.join(pDir, 'dashboard/index.html'), 'utf8');
      expect(dashHtml).toContain('Easy Mode');
      expect(dashHtml).toContain('Pro Mode');
      expect(dashHtml).toContain('whysignage-sdk.iife.js');

      const widgetHtml = fs.readFileSync(path.join(pDir, 'widget/index.html'), 'utf8');
      expect(widgetHtml).toContain('whysignage-sdk.iife.js');
      expect(widgetHtml).toContain('localStorage');
      expect(widgetHtml).not.toMatch(/src\s*=\s*["']\s*["']/);
      expect(fs.existsSync(path.join(pDir, 'README.md'))).toBe(true);
    }
  });

  it('evaluates smart-hours-duty open/closed/holiday state and scan-and-check offline lookup cleanly', () => {
    const hoursWidget = fs.readFileSync(
      path.join(repoRoot, 'plugins/smart-hours-duty/widget/index.html'),
      'utf8',
    );
    const fnHours = hoursWidget.match(/function evaluateHoursDutyState[\s\S]*?outside_opening_hours'\};?\s*\}/);
    expect(fnHours).not.toBeNull();

    const evalHours = vm.runInNewContext(`(${fnHours![0]})`) as (
      cfg: { holidays: string[]; weekly_hours: Record<string, { open: string; close: string; closed?: boolean }> },
      hhmm: string,
      dayKey: string,
      dateISO: string,
    ) => { is_open: boolean; reason: string };

    const cfg = {
      holidays: ['2026-12-25'],
      weekly_hours: { mon: { open: '08:30', close: '19:30' } },
    };
    expect(evalHours(cfg, '10:00', 'mon', '2026-12-21')).toEqual({
      is_open: true,
      reason: 'open_regular_hours',
    });
    expect(evalHours(cfg, '10:00', 'fri', '2026-12-25')).toEqual({
      is_open: false,
      reason: 'public_holiday',
    });

    const scanWidget = fs.readFileSync(
      path.join(repoRoot, 'plugins/scan-and-check/widget/index.html'),
      'utf8',
    );
    const fnScan = scanWidget.match(/function lookupOfflineCatalog[\s\S]*?\|\|null;\s*\}/);
    expect(fnScan).not.toBeNull();

    const lookup = vm.runInNewContext(`(${fnScan![0]})`) as (
      map: Record<string, { name: string; price_cents: number }>,
      code: string,
    ) => { name: string; price_cents: number } | null;

    const catalog: Record<string, { name: string; price_cents: number }> = {};
    for (let i = 0; i < 25000; i++) {
      catalog[`8000000${String(i).padStart(5, '0')}`] = { name: `SKU ${i}`, price_cents: 100 + i };
    }
    const t0 = performance.now();
    const hit = lookup(catalog, '800000024999');
    const elapsedMs = performance.now() - t0;
    expect(hit).toEqual({ name: 'SKU 24999', price_cents: 25099 });
    expect(elapsedMs).toBeLessThan(20);
  });
});
