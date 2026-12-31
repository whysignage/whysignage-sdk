import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const OPERATIONAL_SLUGS = [
  'sheets-sync',
  'auth-dashboard-proxy',
  'room-signage',
  'emergency-override',
  'quick-store-remote',
  'social-reviews',
  'sponsor-sov',
  'weather-triggers',
] as const;

describe('v2.38 Suite of 8 Operational SDK Plugins', () => {
  it('validates all 8 operational plugin.json manifests against extended plugin.schema.json', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/plugin.schema.json'), 'utf8'),
    ) as Record<string, unknown>;
    const validate = ajv.compile(schema);

    for (const slug of OPERATIONAL_SLUGS) {
      const pDir = path.join(repoRoot, 'plugins', slug);
      const manifest = JSON.parse(fs.readFileSync(path.join(pDir, 'plugin.json'), 'utf8')) as {
        id: string;
        features?: Array<{ key: string; default_self_hosted: boolean; min_cloud_tier: string }>;
        settings_schema?: Array<{ key: string; tier_ui: string }>;
      };

      const ok = validate(manifest);
      expect(validate.errors).toBeNull();
      expect(ok).toBe(true);
      expect(manifest.id).toBe(`com.whysignage.${slug}`);
      expect(manifest.features?.length).toBeGreaterThanOrEqual(2);
      expect(manifest.features?.every((f) => f.default_self_hosted === true)).toBe(true);

      const tiers = new Set((manifest.settings_schema ?? []).map((s) => s.tier_ui));
      expect(tiers.has('easy')).toBe(true);
      expect(tiers.has('pro')).toBe(true);

      const dashHtml = fs.readFileSync(path.join(pDir, 'dashboard/index.html'), 'utf8');
      expect(dashHtml).toContain('Easy Mode');
      expect(dashHtml).toContain('Pro Mode');
      expect(dashHtml).toContain('whysignage-sdk.iife.js');

      const widgetHtml = fs.readFileSync(path.join(pDir, 'widget/index.html'), 'utf8');
      expect(widgetHtml).toContain(slug === 'auth-dashboard-proxy'
        ? 'src="/api/v1/device/sdk/whysignage-sdk.js"'
        : 'whysignage-sdk.iife.js');
      expect(widgetHtml).not.toMatch(/\ssrc\s*=\s*["']\s*["']/);
      expect(fs.existsSync(path.join(pDir, 'README.md'))).toBe(true);
    }
  });

  it('evaluates room-signage Free -> Busy -> Free state locally offline as clock advances', () => {
    const widgetHtml = fs.readFileSync(
      path.join(repoRoot, 'plugins/room-signage/widget/index.html'),
      'utf8',
    );
    expect(widgetHtml).toContain('localStorage');
    const fnMatch = widgetHtml.match(/function evaluateRoomTimeline\([\s\S]*?return \{status:cur\?'busy':'free',current:cur,next:nxt\};\s*\}/);
    expect(fnMatch).not.toBeNull();

    const evalFn = vm.runInNewContext(`(${fnMatch![0]})`) as (
      tl: Array<{ uid: string; title: string; start_utc: string; end_utc: string }>,
      nowMs: number,
    ) => { status: string; current: { uid: string } | null; next: { uid: string } | null };

    const timeline = [
      {
        uid: 'ev-1',
        title: 'Product Review',
        start_utc: '2026-12-07T10:00:00Z',
        end_utc: '2026-12-07T10:30:00Z',
      },
    ];

    const before = evalFn(timeline, Date.parse('2026-12-07T09:50:00Z'));
    expect(before.status).toBe('free');
    expect(before.next?.uid).toBe('ev-1');

    const during = evalFn(timeline, Date.parse('2026-12-07T10:15:00Z'));
    expect(during.status).toBe('busy');
    expect(during.current?.uid).toBe('ev-1');

    const after = evalFn(timeline, Date.parse('2026-12-07T10:35:00Z'));
    expect(after.status).toBe('free');
    expect(after.current).toBeNull();
  });
});
