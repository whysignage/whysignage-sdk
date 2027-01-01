import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

interface PluginManifest {
  id: string;
  version: string;
  description: string;
  permissions?: string[];
  layers?: {
    client_widget?: { entrypoint?: string };
    dashboard_ui?: { entrypoint?: string };
    backend_wasm?: { entrypoint?: string; sha256?: string };
    server_wasm?: { entrypoint?: string; sha256?: string };
  };
}

function discoverAllPlugins(): Array<{ slug: string; dir: string }> {
  const pluginsDir = path.join(repoRoot, 'plugins');
  const out = fs
    .readdirSync(pluginsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ slug: d.name, dir: path.join(pluginsDir, d.name) }))
    .filter((p) => fs.existsSync(path.join(p.dir, 'plugin.json')));

  const helloTicker = path.join(repoRoot, 'examples', 'hello-ticker');
  if (fs.existsSync(path.join(helloTicker, 'plugin.json'))) {
    out.push({ slug: 'hello-ticker', dir: helloTicker });
  }
  return out.sort((a, b) => a.slug.localeCompare(b.slug));
}

function extractInlineScripts(html: string): string[] {
  const scripts: string[] = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    const attrs = match[1] ?? '';
    const body = (match[2] ?? '').trim();
    if (/\bsrc\s*=/i.test(attrs) || !body) continue;
    scripts.push(body);
  }
  return scripts;
}

describe('v2.48 All SDK Plugins Schema, Syntax, Layout & Packaging Regression Suite', () => {
  const plugins = discoverAllPlugins();

  it('validates every SDK plugin manifest, entrypoint, WASM binary, box-sizing CSS, and inline JS syntax', () => {
    expect(plugins.length).toBeGreaterThanOrEqual(34);

    const ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(ajv);
    const schema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/plugin.schema.json'), 'utf8'),
    ) as Record<string, unknown>;
    const validate = ajv.compile(schema);

    let widgetCount = 0;
    let scriptCount = 0;

    for (const { slug, dir } of plugins) {
      const manifest = JSON.parse(
        fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8'),
      ) as PluginManifest;

      const valid = validate(manifest);
      expect(
        valid,
        `plugin ${slug} schema errors: ${JSON.stringify(validate.errors)}`,
      ).toBe(true);

      const wasmLayer = manifest.layers?.backend_wasm ?? manifest.layers?.server_wasm;
      if (wasmLayer?.entrypoint) {
        const wasmPath = path.join(dir, wasmLayer.entrypoint);
        expect(fs.existsSync(wasmPath), `${slug} missing WASM ${wasmLayer.entrypoint}`).toBe(true);
        const wasmBytes = fs.readFileSync(wasmPath);
        expect(wasmBytes.subarray(0, 4).equals(Buffer.from([0x00, 0x61, 0x73, 0x6d]))).toBe(true);
        if (wasmLayer.sha256) {
          const gotSha = crypto.createHash('sha256').update(wasmBytes).digest('hex');
          expect(gotSha, `${slug} WASM SHA-256 mismatch`).toBe(wasmLayer.sha256);
        }
      }

      if (manifest.layers?.client_widget?.entrypoint) {
        widgetCount++;
        const widgetPath = path.join(dir, manifest.layers.client_widget.entrypoint);
        expect(fs.existsSync(widgetPath), `${slug} missing client widget`).toBe(true);
        const html = fs.readFileSync(widgetPath, 'utf8');
        if (manifest.id === 'com.whysignage.matchday') {
          // This read-only screen receives state via a dedicated MessagePort.
          // It must not load the generic SDK or open network access inside its sandbox.
          expect(html).not.toContain('whysignage-sdk.iife.js');
          expect(html).not.toMatch(/<script[^>]+src\s*=/i);
          expect(html).toContain("connect-src 'none'");
          expect(html).toContain('whysignage:matchday:connect');
          expect(html).toContain('e.source!==window.parent');
        } else if (slug === 'auth-dashboard-proxy') {
          expect(html).toContain('src="/api/v1/device/sdk/whysignage-sdk.js"');
          expect(html).toContain('c.proxy_token');
          expect(html).toContain('&token=');
        } else {
          expect(html, `${slug} widget missing SDK bundle reference`).toContain('whysignage-sdk.iife.js');
        }
        expect(html, `${slug} widget missing box-sizing: border-box`).toMatch(/box-sizing\s*:\s*border-box/i);
        expect(html, `${slug} widget fell back to SDK Ready`).not.toContain('SDK Ready');
        expect(html, `${slug} widget has empty src attribute`).not.toMatch(/\ssrc\s*=\s*["']\s*["']/);

        const scripts = extractInlineScripts(html);
        for (let i = 0; i < scripts.length; i++) {
          scriptCount++;
          expect(() => {
            new vm.Script(scripts[i], { filename: `${slug}/widget-script-${i}.js` });
          }, `${slug} widget inline script #${i} has JS syntax error`).not.toThrow();
        }
      }

      if (manifest.layers?.dashboard_ui?.entrypoint) {
        const dashPath = path.join(dir, manifest.layers.dashboard_ui.entrypoint);
        expect(fs.existsSync(dashPath), `${slug} missing dashboard UI`).toBe(true);
        const html = fs.readFileSync(dashPath, 'utf8');
        const scripts = extractInlineScripts(html);
        for (let i = 0; i < scripts.length; i++) {
          scriptCount++;
          expect(() => {
            new vm.Script(scripts[i], { filename: `${slug}/dashboard-script-${i}.js` });
          }, `${slug} dashboard inline script #${i} has JS syntax error`).not.toThrow();
        }
      }
    }

    expect(widgetCount).toBeGreaterThanOrEqual(30);
    expect(scriptCount).toBeGreaterThanOrEqual(50);
  });

  it('enforces regression guards for social-reviews, ai-audience-counter, ai-voice-kiosk, programmatic-dooh, and dist zips', () => {
    const reviewsHtml = fs.readFileSync(
      path.join(repoRoot, 'plugins/social-reviews/widget/index.html'),
      'utf8',
    );
    expect(reviewsHtml).toMatch(/cnt\s*<=\s*0/);
    expect(reviewsHtml).toContain('Nessuna recensione');
    expect(reviewsHtml).toContain('No reviews yet');
    expect(reviewsHtml).not.toContain('(d.average_rating||5)');

    const audienceManifest = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'plugins/ai-audience-counter/plugin.json'), 'utf8'),
    ) as PluginManifest;
    expect(audienceManifest.description.toLowerCase()).toContain('stima');
    expect(audienceManifest.description.toLowerCase()).toContain('affluenza');
    expect(audienceManifest.description).not.toContain('Conteggio anonimo presenze');

    const audienceHtml = fs.readFileSync(
      path.join(repoRoot, 'plugins/ai-audience-counter/widget/index.html'),
      'utf8',
    );
    expect(audienceHtml.toLowerCase()).toContain('affluenza');
    expect(audienceHtml).not.toMatch(/activeZones\s*\/\s*2/);

    const voiceHtml = fs.readFileSync(
      path.join(repoRoot, 'plugins/ai-voice-kiosk/widget/index.html'),
      'utf8',
    );
    expect(voiceHtml).toContain('MediaRecorder');
    expect(voiceHtml).toContain('isLocalOnlyEndpoint');
    expect(voiceHtml).toContain('/api/generate');

    const doohHtml = fs.readFileSync(
      path.join(repoRoot, 'plugins/programmatic-dooh/widget/index.html'),
      'utf8',
    );
    expect(doohHtml).toContain('cached_media_url');
    expect(doohHtml).toContain('cached_media_sha256');
    expect(doohHtml).toContain('subtle.digest');
    expect(doohHtml).toContain('createObjectURL');

    // Verify freshly packaged ZIPs & signed registry stay in sync with source plugin fixes (works on clean CI checkout)
    const distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'whysignage-sdk-v248-'));
    try {
      execFileSync(
        process.execPath,
        [path.join(repoRoot, 'scripts/package-plugins.mjs'), '--out', distDir, '--verify'],
        { stdio: 'pipe' },
      );
      expect(fs.existsSync(path.join(distDir, 'registry.json'))).toBe(true);
      expect(fs.existsSync(path.join(distDir, 'registry.signed.json'))).toBe(true);
      const archive = (slug: string) => {
        const { version } = JSON.parse(fs.readFileSync(path.join(repoRoot, 'plugins', slug, 'plugin.json'), 'utf8'));
        return path.join(distDir, `${slug}-${version}.zip`);
      };
      const reviewsZip = archive('social-reviews');
      expect(fs.existsSync(reviewsZip)).toBe(true);
      const zippedReviewsHtml = execFileSync('unzip', ['-p', reviewsZip, 'widget/index.html'], {
        encoding: 'utf8',
      });
      expect(zippedReviewsHtml).toContain('Nessuna recensione');
      expect(zippedReviewsHtml).not.toContain('(d.average_rating||5)');

      const audienceZip = archive('ai-audience-counter');
      expect(fs.existsSync(audienceZip)).toBe(true);
      const zippedAudienceManifest = execFileSync('unzip', ['-p', audienceZip, 'plugin.json'], {
        encoding: 'utf8',
      });
      expect(zippedAudienceManifest.toLowerCase()).toContain('stima anonima affluenza');

      // Verify previously camelCase manifests (ai-studio, menu, weather-pro, qr-hub, airport-fids) bundle whysignage-sdk.iife.js
      const aiStudioZip = archive('ai-studio');
      expect(fs.existsSync(aiStudioZip)).toBe(true);
      const aiStudioListing = execFileSync('unzip', ['-l', aiStudioZip], { encoding: 'utf8' });
      expect(aiStudioListing).toContain('widget/whysignage-sdk.iife.js');
      expect(aiStudioListing).toContain('dashboard/whysignage-sdk.iife.js');
    } finally {
      fs.rmSync(distDir, { recursive: true, force: true });
    }
  }, 30_000);
});
