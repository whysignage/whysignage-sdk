import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(__dirname, '../../..');

describe('v2.31 plugin registry packaging metadata & PQC v2 signatures', () => {
  it('emits registry.signed.json and registry.pubkeys.json with changelog, min_core_version, and envelope_v2', () => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ws-sdk-v231-'));
    try {
      execFileSync(
        process.execPath,
        [path.join(repoRoot, 'scripts/package-plugins.mjs'), '--out', outDir, '--verify'],
        { cwd: repoRoot, stdio: 'pipe' }
      );

      const registryDoc = JSON.parse(
        fs.readFileSync(path.join(outDir, 'registry.json'), 'utf8')
      ) as {
        version: number;
        plugins: Array<{
          id: string;
          version: string;
          changelog: string;
          min_core_version: string;
          urgent: boolean;
          verified_official: boolean;
          zip_sha256: string;
          envelope_v2: unknown;
        }>;
      };
      const signedEnvelope = JSON.parse(
        fs.readFileSync(path.join(outDir, 'registry.signed.json'), 'utf8')
      ) as {
        registry_bytes_b64: string;
        signature_b64: string;
        publisher_public_key_b64: string;
        envelope_v2: { domain_ctx?: string };
      };
      const pubKeys = JSON.parse(
        fs.readFileSync(path.join(outDir, 'registry.pubkeys.json'), 'utf8')
      ) as {
        key_id: string;
        ed25519_public_key_b64: string;
        publisher_bundle: { key_id: string; ed25519_pub_b64u: string; mldsa65_pub_b64u: string };
      };

      expect(registryDoc.version).toBe(1);
      expect(registryDoc.plugins.length).toBeGreaterThan(10);
      for (const entry of registryDoc.plugins) {
        expect(typeof entry.changelog).toBe('string');
        expect(entry.min_core_version).toMatch(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
        expect(typeof entry.urgent).toBe('boolean');
        expect(entry.verified_official).toBe(true);
        expect(entry.zip_sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(entry.envelope_v2).toBeTruthy();
      }
      expect(signedEnvelope.signature_b64.length).toBeGreaterThan(20);
      expect(signedEnvelope.envelope_v2).toBeTruthy();
      expect(pubKeys.ed25519_public_key_b64).toBe(signedEnvelope.publisher_public_key_b64);
      expect(pubKeys.publisher_bundle.mldsa65_pub_b64u.length).toBeGreaterThan(50);
    } finally {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
  }, 30_000);

  it('rejects packaging a plugin manifest missing or with invalid min_core_version', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ws-sdk-bad-mincore-'));
    const badPluginsDir = path.join(tmpRoot, 'plugins');
    const outDir = path.join(tmpRoot, 'out');
    const badPlugin = path.join(badPluginsDir, 'broken-plugin');
    fs.mkdirSync(path.join(badPlugin, 'widget'), { recursive: true });
    fs.writeFileSync(path.join(badPlugin, 'widget', 'index.html'), '<html></html>');
    fs.writeFileSync(
      path.join(badPlugin, 'plugin.json'),
      JSON.stringify({
        id: 'com.acme.broken',
        name: 'Broken Plugin',
        version: '1.0.0',
        description: 'Missing min_core_version',
        author: 'Acme',
        license: 'MIT',
        permissions: [],
        layers: {
          client_widget: { entrypoint: 'widget/index.html', offline_bundle: true, sdk_version: '1.0' },
        },
      })
    );
    try {
      expect(() =>
        execFileSync(
          process.execPath,
          [path.join(repoRoot, 'scripts/package-plugins.mjs'), '--plugins-dir', badPluginsDir, '--out', outDir],
          { cwd: repoRoot, stdio: 'pipe' }
        )
      ).toThrow();
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
