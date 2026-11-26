#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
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
fs.mkdirSync(outDir, { recursive: true });

const entries = fs
  .readdirSync(pluginsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const registryPlugins = [];

for (const slug of entries) {
  const pluginDir = path.join(pluginsDir, slug);
  const manifestPath = path.join(pluginDir, 'plugin.json');
  if (!fs.existsSync(manifestPath)) continue;

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const zipName = `${slug}-${manifest.version}.zip`;
  const zipPath = path.join(outDir, zipName);
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: pluginDir });
  const zipBytes = fs.readFileSync(zipPath);
  const zipSha256 = crypto.createHash('sha256').update(zipBytes).digest('hex');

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

const doc = {
  version: 1,
  generated_at_utc: new Date().toISOString(),
  plugins: registryPlugins,
};

const registryJsonPath = path.join(outDir, 'registry.json');
const registryRaw = Buffer.from(JSON.stringify(doc, null, 2), 'utf8');
fs.writeFileSync(registryJsonPath, registryRaw);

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
const sig = crypto.sign(null, registryRaw, privKey);

const envelope = {
  registry_bytes_b64: registryRaw.toString('base64'),
  signature_b64: sig.toString('base64'),
  publisher_public_key_b64: rawPub.toString('base64'),
};

const signedPath = path.join(outDir, 'registry.signed.json');
fs.writeFileSync(signedPath, JSON.stringify(envelope, null, 2));

if (verifyMode) {
  const ok = crypto.verify(null, Buffer.from(envelope.registry_bytes_b64, 'base64'), pubKey, Buffer.from(envelope.signature_b64, 'base64'));
  if (!ok) {
    throw new Error('Ed25519 self-verification of registry.signed.json failed');
  }
}

console.log(`Packaged ${registryPlugins.length} official plugins -> ${signedPath}`);
