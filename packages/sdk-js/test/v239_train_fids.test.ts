import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

describe('v2.39–v2.40 Train FIDS & Smart Queue Web Booking SDK Plugins', () => {
  it('validates train-fids and updated queue plugin.json manifests against plugin.schema.json', () => {
    const ajv = new Ajv2020({ allErrors: true });
    addFormats(ajv);
    const schema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/plugin.schema.json'), 'utf8'),
    ) as Record<string, unknown>;
    const validate = ajv.compile(schema);

    for (const slug of ['train-fids', 'queue']) {
      const pDir = path.join(repoRoot, 'plugins', slug);
      const manifest = JSON.parse(fs.readFileSync(path.join(pDir, 'plugin.json'), 'utf8')) as {
        id: string;
        features?: Array<{ key: string; default_self_hosted: boolean }>;
        settings_schema?: Array<{ key: string; tier_ui: string }>;
      };

      const ok = validate(manifest);
      expect(validate.errors).toBeNull();
      expect(ok).toBe(true);
      expect(manifest.id).toBe(`com.whysignage.${slug}`);
      expect(manifest.features?.length).toBeGreaterThanOrEqual(2);
      expect(manifest.features?.every((f) => f.default_self_hosted === true)).toBe(true);

      const widgetHtml = fs.readFileSync(path.join(pDir, 'widget/index.html'), 'utf8');
      expect(widgetHtml.length).toBeGreaterThan(200);
      expect(fs.existsSync(path.join(pDir, 'README.md'))).toBe(true);
    }
  });
});
