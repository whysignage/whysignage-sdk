import { createHash, timingSafeEqual } from 'node:crypto';

const KEY_ID = /^[a-z0-9][a-z0-9_-]{2,63}$/;
export const DEVELOPMENT_PUBLISHER_ID = 'whysignage-sdk-local-development';

function rawPublicKey(encoded, size) {
  if (typeof encoded !== 'string' || !/^[A-Za-z0-9_-]+$/.test(encoded)) {
    throw new Error('Invalid publisher public key encoding');
  }
  const bytes = Buffer.from(encoded, 'base64url');
  if (bytes.length !== size || bytes.toString('base64url') !== encoded) {
    throw new Error('Invalid publisher public key encoding or size');
  }
  return bytes;
}

// SHA-256 over canonical raw public-key bytes, not over PEM/SPKI/Base64 text.
export function publisherFingerprints(bundle) {
  const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
  return {
    publisher_bundle_sha256: sha256(Buffer.from(JSON.stringify([
      bundle.key_id, bundle.ed25519_pub_b64u, bundle.mldsa65_pub_b64u,
    ]), 'utf8')),
    ed25519_sha256: sha256(rawPublicKey(bundle.ed25519_pub_b64u, 32)),
    mldsa65_sha256: sha256(rawPublicKey(bundle.mldsa65_pub_b64u, 1952)),
  };
}

export function validateApprovedPublisher(bundle) {
  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle) ||
      Object.keys(bundle).sort().join(',') !== 'ed25519_pub_b64u,key_id,mldsa65_pub_b64u') {
    throw new Error('Approved publisher pin must contain exactly a key ID and two public keys');
  }
  if (typeof bundle.key_id !== 'string' || !KEY_ID.test(bundle.key_id) ||
      bundle.key_id === 'whysignage_sdk_pub_v2' || bundle.key_id === DEVELOPMENT_PUBLISHER_ID) {
    throw new Error('Release requires a new stable approved publisher key ID (not the legacy or development ID)');
  }
  publisherFingerprints(bundle);
  return bundle;
}

export function assertApprovedPublisher(approved, bundle) {
  validateApprovedPublisher(approved);
  if (bundle.key_id !== approved.key_id) {
    throw new Error('Registry publisher key ID does not match the approved public pin');
  }
  const actual = publisherFingerprints(bundle);
  for (const [algorithm, size] of [['ed25519', 32], ['mldsa65', 1952]]) {
    const field = algorithm + '_pub_b64u';
    if (!timingSafeEqual(rawPublicKey(bundle[field], size), rawPublicKey(approved[field], size))) {
      throw new Error(`Registry ${algorithm} public key does not match the approved public pin`);
    }
  }
  return actual;
}
