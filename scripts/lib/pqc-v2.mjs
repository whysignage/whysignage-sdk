import crypto from 'node:crypto';
import { ed25519 } from '../../packages/sdk-js/node_modules/@noble/curves/esm/ed25519.js';
import { ml_dsa65 } from '../../packages/sdk-js/node_modules/@noble/post-quantum/ml-dsa.js';

export const PQC_ENVELOPE_VERSION_V2 = 2;
export const PQC_DEFAULT_MAX_ENVELOPE_BYTES = 512 * 1024;
export const PQC_MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

export const PQC_ED25519_PK_LEN = 32;
export const PQC_ED25519_SEED_LEN = 32;
export const PQC_ED25519_SIG_LEN = 64;
export const PQC_MLDSA65_PK_LEN = 1952;
export const PQC_MLDSA65_SEED_LEN = 32;
export const PQC_MLDSA65_SIG_LEN = 3309;

export const PROFILE_ED25519_V1 = 'ed25519-v1';
export const PROFILE_HYBRID_V2 = 'hybrid-ed25519-mldsa65-v2';

export const DOMAIN_MANIFEST_V2 = 'whysignage-manifest-v2';
export const DOMAIN_PAIRING_V2 = 'whysignage-pairing-v2';
export const DOMAIN_PLUGIN_V2 = 'whysignage-plugin-v2';
export const DOMAIN_OTA_V2 = 'whysignage-ota-v2';
export const DOMAIN_KEY_ROTATION_V2 = 'whysignage-key-rotation-v2';

export const ALLOWED_DOMAIN_CTX = new Set([
  DOMAIN_MANIFEST_V2,
  DOMAIN_PAIRING_V2,
  DOMAIN_PLUGIN_V2,
  DOMAIN_OTA_V2,
  DOMAIN_KEY_ROTATION_V2,
]);

const STRICT_B64U_RE = /^[A-Za-z0-9_-]+$/;
const HEADER_DISALLOWED_RE = /[|\s]/;

export class PqcVerifyError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'PqcVerifyError';
    this.code = code;
  }
}

export function cryptoProfileRank(profile) {
  switch (profile) {
    case PROFILE_ED25519_V1:
      return 1;
    case PROFILE_HYBRID_V2:
      return 2;
    default:
      return 0;
  }
}

export function encodeBase64UrlNoPad(bytes) {
  return Buffer.from(bytes)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function decodeBase64UrlStrict(input) {
  if (typeof input !== 'string' || !input || !STRICT_B64U_RE.test(input)) {
    throw new PqcVerifyError(
      'malformed_b64u',
      'Empty, whitespace, or non-base64url characters present',
    );
  }
  const mod = input.length % 4;
  if (mod === 1) {
    throw new PqcVerifyError('malformed_b64u', 'Invalid unpadded base64url length');
  }
  const b64 =
    input.replace(/-/g, '+').replace(/_/g, '/') + (mod === 0 ? '' : '='.repeat(4 - mod));
  const out = Buffer.from(b64, 'base64');
  if (encodeBase64UrlNoPad(out) !== input) {
    throw new PqcVerifyError('malformed_b64u', 'Non-canonical unpadded base64url encoding');
  }
  return new Uint8Array(out);
}

export function sha384HexLower(bytes) {
  return crypto.createHash('sha384').update(bytes).digest('hex').toLowerCase();
}

export function buildSigningInputV2({
  cryptoProfile,
  domainCtx,
  keyId,
  sequenceNumber,
  issuedAtUtc,
  expiresAtUtc,
  rawPayload,
}) {
  const hashHex = sha384HexLower(rawPayload);
  return `v2|${cryptoProfile}|${domainCtx}|${keyId}|${sequenceNumber}|${issuedAtUtc}|${expiresAtUtc}|${hashHex}`;
}

function buildEd25519DomainMsg(domainCtx, signingInputBytes) {
  const ctx = Buffer.from(domainCtx, 'utf8');
  return Buffer.concat([ctx, Buffer.from([0x00]), Buffer.from(signingInputBytes)]);
}

export function extractEd25519SeedFromPrivateKey(privKey, rawExpectedPub = null) {
  const pkcs8 = privKey.export({ type: 'pkcs8', format: 'der' });
  const seed = new Uint8Array(pkcs8.subarray(pkcs8.length - PQC_ED25519_SEED_LEN));
  const derivedPub = ed25519.getPublicKey(seed);
  if (rawExpectedPub && !Buffer.from(derivedPub).equals(Buffer.from(rawExpectedPub))) {
    throw new Error('Derived Ed25519 public key does not match SPKI public key');
  }
  return seed;
}

export function keygenHybridFromSeeds(keyId, edSeed, mlSeed) {
  if (edSeed.length !== PQC_ED25519_SEED_LEN || mlSeed.length !== PQC_MLDSA65_SEED_LEN) {
    throw new PqcVerifyError(
      'invalid_seed',
      'Expected 32-byte Ed25519 + 32-byte ML-DSA-65 seeds',
    );
  }
  const edPub = ed25519.getPublicKey(edSeed);
  const mlKp = ml_dsa65.keygen(mlSeed);
  return {
    keyId,
    ed25519Seed: new Uint8Array(edSeed),
    mldsa65Seed: new Uint8Array(mlSeed),
    ed25519PublicKey: edPub,
    mldsa65PublicKey: mlKp.publicKey,
    mldsa65SecretKey: mlKp.secretKey,
    publicBundle: {
      key_id: keyId,
      ed25519_pub_b64u: encodeBase64UrlNoPad(edPub),
      mldsa65_pub_b64u: encodeBase64UrlNoPad(mlKp.publicKey),
    },
  };
}

export function signEnvelopeV2({
  ed25519Seed,
  mldsa65Seed,
  keyId,
  domainCtx,
  sequenceNumber,
  rawPayload,
  issuedAtUtc,
  expiresAtUtc,
}) {
  if (!ALLOWED_DOMAIN_CTX.has(domainCtx)) {
    throw new PqcVerifyError('unknown_domain', `Unsupported domain_ctx: ${domainCtx}`);
  }
  const issued = issuedAtUtc || new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const expires =
    expiresAtUtc ||
    new Date(Date.parse(issued) + 365 * 86400 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  const payloadBytes = Buffer.isBuffer(rawPayload)
    ? new Uint8Array(rawPayload)
    : new Uint8Array(Buffer.from(rawPayload));

  const signingInputStr = buildSigningInputV2({
    cryptoProfile: PROFILE_HYBRID_V2,
    domainCtx,
    keyId,
    sequenceNumber,
    issuedAtUtc: issued,
    expiresAtUtc: expires,
    rawPayload: payloadBytes,
  });
  const signingInput = new Uint8Array(Buffer.from(signingInputStr, 'utf8'));
  const ctxBytes = new Uint8Array(Buffer.from(domainCtx, 'utf8'));

  const edMsg = new Uint8Array(buildEd25519DomainMsg(domainCtx, signingInput));
  const edSig = ed25519.sign(edMsg, ed25519Seed);

  const mlKp = ml_dsa65.keygen(mldsa65Seed);
  const mlSig = ml_dsa65.sign(signingInput, mlKp.secretKey, { context: ctxBytes });

  return {
    version: PQC_ENVELOPE_VERSION_V2,
    crypto_profile: PROFILE_HYBRID_V2,
    domain_ctx: domainCtx,
    key_id: keyId,
    sequence_number: sequenceNumber,
    issued_at_utc: issued,
    expires_at_utc: expires,
    payload_b64u: encodeBase64UrlNoPad(payloadBytes),
    signatures: {
      ed25519_b64u: encodeBase64UrlNoPad(edSig),
      mldsa65_b64u: encodeBase64UrlNoPad(mlSig),
    },
  };
}

export function parseAndVerifyEnvelopeV2Json(rawEnvelopeJson, pinnedBundle, opts) {
  const byteLen = Buffer.byteLength(rawEnvelopeJson, 'utf8');
  const limit =
    opts.maxEnvelopeBytes && opts.maxEnvelopeBytes > 0
      ? opts.maxEnvelopeBytes
      : PQC_DEFAULT_MAX_ENVELOPE_BYTES;
  if (byteLen > limit) {
    throw new PqcVerifyError(
      'envelope_too_large',
      `Envelope size ${byteLen} exceeds maximum ${limit} bytes`,
    );
  }
  let parsed;
  try {
    parsed = JSON.parse(rawEnvelopeJson);
  } catch (err) {
    throw new PqcVerifyError('invalid_json', `Invalid JSON: ${String(err)}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new PqcVerifyError('invalid_json', 'Envelope must be a JSON object');
  }
  return verifyEnvelopeV2(parsed, pinnedBundle, opts);
}

export function verifyEnvelopeV2(env, pinnedBundle, opts) {
  if (!env || typeof env !== 'object') {
    throw new PqcVerifyError('invalid_envelope', 'Envelope must be an object');
  }
  if (env.version !== PQC_ENVELOPE_VERSION_V2) {
    throw new PqcVerifyError('bad_version', `Unsupported version ${env.version}`);
  }
  for (const field of [
    env.crypto_profile,
    env.domain_ctx,
    env.key_id,
    env.issued_at_utc,
    env.expires_at_utc,
  ]) {
    if (typeof field !== 'string' || !field || HEADER_DISALLOWED_RE.test(field)) {
      throw new PqcVerifyError(
        'malformed_header',
        'Header field missing or contains delimiter/whitespace',
      );
    }
  }
  if (!ALLOWED_DOMAIN_CTX.has(env.domain_ctx)) {
    throw new PqcVerifyError('unknown_domain', `Unsupported domain_ctx: ${env.domain_ctx}`);
  }
  if (opts.expectedDomainCtx && env.domain_ctx !== opts.expectedDomainCtx) {
    throw new PqcVerifyError(
      'domain_mismatch',
      `Expected domain_ctx=${opts.expectedDomainCtx}, got ${env.domain_ctx}`,
    );
  }
  const minProfile = opts.minCryptoProfile || PROFILE_HYBRID_V2;
  if (cryptoProfileRank(env.crypto_profile) === 0) {
    throw new PqcVerifyError('unknown_profile', `Unknown crypto_profile: ${env.crypto_profile}`);
  }
  if (cryptoProfileRank(env.crypto_profile) < cryptoProfileRank(minProfile)) {
    throw new PqcVerifyError(
      'downgrade_rejected',
      `Crypto profile ${env.crypto_profile} rejected below minimum ${minProfile}`,
    );
  }
  if (env.crypto_profile !== PROFILE_HYBRID_V2) {
    throw new PqcVerifyError(
      'unsupported_v2_profile',
      `SignedEnvelopeV2 requires ${PROFILE_HYBRID_V2}`,
    );
  }
  if (pinnedBundle.key_id && env.key_id !== pinnedBundle.key_id) {
    throw new PqcVerifyError(
      'key_id_mismatch',
      `Envelope key_id=${env.key_id} does not match pinned=${pinnedBundle.key_id}`,
    );
  }

  const issuedMs = Date.parse(env.issued_at_utc);
  const expiresMs = Date.parse(env.expires_at_utc);
  if (!Number.isFinite(issuedMs) || !Number.isFinite(expiresMs)) {
    throw new PqcVerifyError('bad_timestamp', 'Invalid RFC3339 timestamp');
  }
  const nowMs = opts.nowUtcMs ?? Date.now();
  if (issuedMs > nowMs + PQC_MAX_CLOCK_SKEW_MS) {
    throw new PqcVerifyError('not_yet_valid', 'Envelope issued_at_utc is in the future');
  }
  if (nowMs > expiresMs) {
    throw new PqcVerifyError('expired', 'Envelope has expired');
  }

  if (!opts.skipReplayCheck) {
    if (!Number.isInteger(env.sequence_number) || env.sequence_number <= 0) {
      throw new PqcVerifyError('replay_rejected', 'sequence_number must be > 0');
    }
    const lastSeq = opts.lastAcceptedSeq ?? 0;
    if (env.sequence_number <= lastSeq) {
      throw new PqcVerifyError(
        'replay_rejected',
        `sequence_number ${env.sequence_number} <= last accepted ${lastSeq}`,
      );
    }
  }

  if (!env.signatures || typeof env.signatures !== 'object') {
    throw new PqcVerifyError('missing_signatures', 'Missing signatures object');
  }

  const rawPayload = decodeBase64UrlStrict(env.payload_b64u);
  const edSig = decodeBase64UrlStrict(env.signatures.ed25519_b64u);
  if (edSig.length !== PQC_ED25519_SIG_LEN) {
    throw new PqcVerifyError(
      'bad_sig_len',
      `Ed25519 signature must be ${PQC_ED25519_SIG_LEN} bytes`,
    );
  }
  const mlSig = decodeBase64UrlStrict(env.signatures.mldsa65_b64u);
  if (mlSig.length !== PQC_MLDSA65_SIG_LEN) {
    throw new PqcVerifyError(
      'bad_sig_len',
      `ML-DSA-65 signature must be ${PQC_MLDSA65_SIG_LEN} bytes`,
    );
  }
  const edPk = decodeBase64UrlStrict(pinnedBundle.ed25519_pub_b64u);
  if (edPk.length !== PQC_ED25519_PK_LEN) {
    throw new PqcVerifyError('invalid_pk', 'Invalid Ed25519 public key length');
  }
  const mlPk = decodeBase64UrlStrict(pinnedBundle.mldsa65_pub_b64u);
  if (mlPk.length !== PQC_MLDSA65_PK_LEN) {
    throw new PqcVerifyError('invalid_pk', 'Invalid ML-DSA-65 public key length');
  }

  const signingInputStr = buildSigningInputV2({
    cryptoProfile: env.crypto_profile,
    domainCtx: env.domain_ctx,
    keyId: env.key_id,
    sequenceNumber: env.sequence_number,
    issuedAtUtc: env.issued_at_utc,
    expiresAtUtc: env.expires_at_utc,
    rawPayload,
  });
  const signingInput = new Uint8Array(Buffer.from(signingInputStr, 'utf8'));
  const ctxBytes = new Uint8Array(Buffer.from(env.domain_ctx, 'utf8'));

  const edMsg = new Uint8Array(buildEd25519DomainMsg(env.domain_ctx, signingInput));
  let edOk = false;
  try {
    edOk = ed25519.verify(edSig, edMsg, edPk);
  } catch {
    edOk = false;
  }

  let mlOk = false;
  try {
    mlOk = ml_dsa65.verify(mlSig, signingInput, mlPk, { context: ctxBytes });
  } catch {
    mlOk = false;
  }

  if (!edOk || !mlOk) {
    throw new PqcVerifyError(
      'signature_invalid',
      'Hybrid Ed25519 + ML-DSA-65 signature verification failed',
    );
  }

  return rawPayload;
}
