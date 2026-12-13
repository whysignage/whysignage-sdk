import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { assertApprovedPublisher, publisherFingerprints, validateApprovedPublisher } from './publisher-pin.mjs';

test('approved ID and fingerprints round-trip on both public key formats', () => {
  const ed25519 = Buffer.alloc(32, 1);
  const mldsa65 = Buffer.alloc(1952, 2);
  const bundle = {
    key_id: 'publisher-fixture-v1',
    ed25519_pub_b64u: ed25519.toString('base64url'),
    mldsa65_pub_b64u: mldsa65.toString('base64url'),
  };
  const expected = {
    publisher_bundle_sha256: createHash('sha256').update(JSON.stringify([
      bundle.key_id, bundle.ed25519_pub_b64u, bundle.mldsa65_pub_b64u,
    ]), 'utf8').digest('hex'),
    ed25519_sha256: createHash('sha256').update(ed25519).digest('hex'),
    mldsa65_sha256: createHash('sha256').update(mldsa65).digest('hex'),
  };
  assert.deepEqual(publisherFingerprints(bundle), expected);
  const approved = validateApprovedPublisher(bundle);
  assert.deepEqual(assertApprovedPublisher(approved, bundle), expected);
});
