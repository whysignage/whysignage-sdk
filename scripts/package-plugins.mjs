#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
let outDir = path.resolve(process.cwd(), 'dist');
let verifyMode = false;
let baseUrl = 'https://github.com/whysignage/whysignage-sdk/releases/latest/download';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out' && args[i + 1]) {
    outDir = path.resolve(args[++i]);
  } else if (args[i] === '--base-url' && args[i + 1]) {
    baseUrl = args[++i].replace(/\/+$/, '');
  } else if (args[i] === '--verify') {
    verifyMode = true;
  }
}

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const pluginsDir = path.join(repoRoot, 'plugins');
const sdkBundlePath = path.join(repoRoot, 'packages', 'sdk-js', 'dist', 'whysignage-sdk.iife.js');
if (!fs.existsSync(sdkBundlePath)) {
  throw new Error(
    `Built JS SDK bundle missing at ${sdkBundlePath}. Run "npm run build" in packages/sdk-js first.`
  );
}
fs.mkdirSync(outDir, { recursive: true });

let privKey;
let pubKey;
const envPriv = process.env.REGISTRY_ED25519_PRIVATE_KEY_PEM;
if (envPriv && envPriv.trim()) {
  privKey = crypto.createPrivateKey(envPriv);
  pubKey = crypto.createPublicKey(privKey);
} else {
  const kp = crypto.generateKeyPairSync('ed25519');
  privKey = kp.privateKey;
  pubKey = kp.publicKey;
}
const spkiDer = pubKey.export({ type: 'spki', format: 'der' });
const rawPub = spkiDer.subarray(spkiDer.length - 32);

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(s, d);
    } else if (entry.isFile()) {
      fs.copyFileSync(s, d);
    }
  }
}

const pluginSources = fs
  .readdirSync(pluginsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => ({ slug: d.name, dir: path.join(pluginsDir, d.name) }));

const helloTickerDir = path.join(repoRoot, 'examples', 'hello-ticker');
if (fs.existsSync(path.join(helloTickerDir, 'plugin.json'))) {
  pluginSources.push({ slug: 'hello-ticker', dir: helloTickerDir });
}
pluginSources.sort((a, b) => a.slug.localeCompare(b.slug));

const registryPlugins = [];
const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'whysignage-pkg-'));

try {
  for (const { slug, dir: pluginDir } of pluginSources) {
    const manifestPath = path.join(pluginDir, 'plugin.json');
    if (!fs.existsSync(manifestPath)) continue;

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const stageDir = path.join(stagingRoot, slug);
    copyDirRecursive(pluginDir, stageDir);

    const wasmLayer = manifest.layers?.backend_wasm || manifest.layers?.server_wasm;
    if (wasmLayer?.entrypoint) {
      const wasmPath = path.join(stageDir, wasmLayer.entrypoint);
      if (!fs.existsSync(wasmPath)) {
        throw new Error(`Missing WASM binary for ${slug}: ${wasmPath}`);
      }
      const wasmBytes = fs.readFileSync(wasmPath);
      if (
        wasmBytes.length < 4 ||
        !wasmBytes.subarray(0, 4).equals(Buffer.from([0x00, 0x61, 0x73, 0x6d]))
      ) {
        throw new Error(`Invalid WASM magic bytes in ${slug}: ${wasmLayer.entrypoint}`);
      }
      if (wasmLayer.sha256) {
        const wasmSha = crypto.createHash('sha256').update(wasmBytes).digest('hex');
        if (wasmSha !== wasmLayer.sha256) {
          throw new Error(
            `WASM SHA-256 mismatch in ${slug}: expected ${wasmLayer.sha256}, got ${wasmSha}`
          );
        }
      }
    }

    const expectsSdkDirs = [];
    if (manifest.layers?.client_widget?.entrypoint) {
      expectsSdkDirs.push(path.dirname(manifest.layers.client_widget.entrypoint));
    }
    if (manifest.layers?.dashboard_ui?.entrypoint) {
      expectsSdkDirs.push(path.dirname(manifest.layers.dashboard_ui.entrypoint));
    }
    for (const relLayerDir of new Set(expectsSdkDirs)) {
      const targetLayerDir = path.join(stageDir, relLayerDir);
      fs.mkdirSync(targetLayerDir, { recursive: true });
      fs.copyFileSync(sdkBundlePath, path.join(targetLayerDir, 'whysignage-sdk.iife.js'));
    }

    const unsignedManifest = { ...manifest };
    delete unsignedManifest.signature;
    const canonicalManifest = Buffer.from(JSON.stringify(unsignedManifest), 'utf8');
    const pluginSig = crypto.sign(null, canonicalManifest, privKey);
    manifest.signature = {
      algorithm: 'ed25519',
      public_key_b64: rawPub.toString('base64'),
      signature_b64: pluginSig.toString('base64'),
    };
    fs.writeFileSync(path.join(stageDir, 'plugin.json'), JSON.stringify(manifest, null, 2));

    const zipName = `${slug}-${manifest.version}.zip`;
    const zipPath = path.join(outDir, zipName);
    if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

    execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: stageDir });
    const zipBytes = fs.readFileSync(zipPath);
    const zipSha256 = crypto.createHash('sha256').update(zipBytes).digest('hex');

    if (verifyMode && expectsSdkDirs.length > 0) {
      const zipList = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' });
      for (const relLayerDir of new Set(expectsSdkDirs)) {
        const expectedEntry = path.posix.join(relLayerDir.replace(/\\/g, '/'), 'whysignage-sdk.iife.js');
        if (!zipList.split(/\r?\n/).includes(expectedEntry)) {
          throw new Error(`Packaged zip ${zipName} missing bundled SDK ${expectedEntry}`);
        }
      }
    }

    registryPlugins.push({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      description: manifest.description,
      author: manifest.author,
      license: manifest.license,
      categories: manifest.categories || [],
      verified_official: true,
      download_url: `${baseUrl}/${zipName}`,
      zip_sha256: zipSha256,
      manifest,
    });
  }
} finally {
  fs.rmSync(stagingRoot, { recursive: true, force: true });
}

const doc = {
  version: 1,
  generated_at_utc: new Date().toISOString(),
  plugins: registryPlugins,
};

const registryJsonPath = path.join(outDir, 'registry.json');
const registryRaw = Buffer.from(JSON.stringify(doc, null, 2), 'utf8');
fs.writeFileSync(registryJsonPath, registryRaw);

const sig = crypto.sign(null, registryRaw, privKey);

const envelope = {
  registry_bytes_b64: registryRaw.toString('base64'),
  signature_b64: sig.toString('base64'),
  publisher_public_key_b64: rawPub.toString('base64'),
};

const signedPath = path.join(outDir, 'registry.signed.json');
fs.writeFileSync(signedPath, JSON.stringify(envelope, null, 2));

if (verifyMode) {
  const parsedDoc = JSON.parse(fs.readFileSync(registryJsonPath, 'utf8'));
  for (const item of parsedDoc.plugins) {
    const zipFile = path.join(outDir, `${path.basename(item.download_url)}`);
    const actualSha = crypto.createHash('sha256').update(fs.readFileSync(zipFile)).digest('hex');
    if (actualSha !== item.zip_sha256) {
      throw new Error(`Zip SHA-256 mismatch for ${item.id}`);
    }
    const zippedManifestRaw = execFileSync('unzip', ['-p', zipFile, 'plugin.json'], {
      encoding: 'utf8',
    });
    const zippedManifest = JSON.parse(zippedManifestRaw);
    if (zippedManifest.signature?.algorithm !== 'ed25519' || !zippedManifest.signature?.signature_b64) {
      throw new Error(`Missing Ed25519 signature inside ${path.basename(zipFile)} plugin.json`);
    }
    const unsigned = { ...zippedManifest };
    delete unsigned.signature;
    const pluginSigValid = crypto.verify(
      null,
      Buffer.from(JSON.stringify(unsigned), 'utf8'),
      pubKey,
      Buffer.from(zippedManifest.signature.signature_b64, 'base64')
    );
    if (!pluginSigValid) {
      throw new Error(`Ed25519 plugin.json signature verification failed for ${item.id}`);
    }
  }
  const ok = crypto.verify(
    null,
    Buffer.from(envelope.registry_bytes_b64, 'base64'),
    pubKey,
    Buffer.from(envelope.signature_b64, 'base64')
  );
  if (!ok) {
    throw new Error('Ed25519 self-verification of registry.signed.json failed');
  }
}

console.log(`Packaged ${registryPlugins.length} official plugins -> ${signedPath}`);
