import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// @ts-expect-error ESM helper tested directly across Node scripts and Vitest
import {
  DOMAIN_PLUGIN_V2,
  PROFILE_HYBRID_V2,
  PqcVerifyError,
  decodeBase64UrlStrict,
  extractEd25519SeedFromPrivateKey,
  keygenHybridFromSeeds,
  parseAndVerifyEnvelopeV2Json,
  signEnvelopeV2,
  verifyEnvelopeV2,
} from '../../../scripts/lib/pqc-v2.mjs';

const vectorsPath = path.resolve(__dirname, 'fixtures/crypto-test-vectors-v2.json');
const vectors = JSON.parse(fs.readFileSync(vectorsPath, 'utf8'));
const fixedNowMs = Date.parse(vectors.fixed_now_utc);

describe('whysignage-sdk PQC v2 hybrid plugin signing', () => {
  it('derives identical public keys from Go deterministic seeds', () => {
    const edSeed = decodeBase64UrlStrict(vectors.server_ed25519_seed_b64u);
    const mlSeed = decodeBase64UrlStrict(vectors.server_mldsa65_seed_b64u);
    const kp = keygenHybridFromSeeds(vectors.server_public_bundle.key_id, edSeed, mlSeed);
    expect(kp.publicBundle).toEqual(vectors.server_public_bundle);
  });

  it('verifies all 5 domain_ctx golden envelopes and rejects all 7 negative vectors', () => {
    for (const vec of vectors.valid_envelopes) {
      const payloadBytes = parseAndVerifyEnvelopeV2Json(
        JSON.stringify(vec.envelope),
        vectors.server_public_bundle,
        {
          expectedDomainCtx: vec.domain_ctx,
          minCryptoProfile: PROFILE_HYBRID_V2,
          nowUtcMs: fixedNowMs,
          lastAcceptedSeq: vec.envelope.sequence_number - 1,
        },
      );
      expect(Buffer.from(payloadBytes).toString('utf8')).toBe(vec.payload_utf8);
    }

    for (const neg of vectors.negative_cases) {
      const rawJson = neg.raw_envelope_json ?? JSON.stringify(neg.envelope);
      expect(() =>
        parseAndVerifyEnvelopeV2Json(rawJson, vectors.server_public_bundle, {
          expectedDomainCtx: neg.expected_domain_ctx,
          minCryptoProfile: neg.min_crypto_profile,
          maxEnvelopeBytes: neg.max_envelope_bytes,
          nowUtcMs: fixedNowMs,
          lastAcceptedSeq: neg.last_accepted_seq,
        }),
      ).toThrow(PqcVerifyError);
    }
  });

  it('signs and verifies whysignage-plugin-v2 bundles from PEM + ML-DSA-65 seed with logical AND', () => {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
    const spki = publicKey.export({ type: 'spki', format: 'der' });
    const rawPub = spki.subarray(spki.length - 32);
    const edSeed = extractEd25519SeedFromPrivateKey(privateKey, rawPub);
    const mlSeed = new Uint8Array(crypto.randomBytes(32));
    const kp = keygenHybridFromSeeds('whysignage_sdk_test_v2', edSeed, mlSeed);

    const payload = Buffer.from(JSON.stringify({ id: 'com.whysignage.test', version: '1.0.0' }), 'utf8');
    const env = signEnvelopeV2({
      ed25519Seed: kp.ed25519Seed,
      mldsa65Seed: kp.mldsa65Seed,
      keyId: kp.keyId,
      domainCtx: DOMAIN_PLUGIN_V2,
      sequenceNumber: 1,
      rawPayload: payload,
    });

    const verified = verifyEnvelopeV2(env, kp.publicBundle, {
      expectedDomainCtx: DOMAIN_PLUGIN_V2,
      minCryptoProfile: PROFILE_HYBRID_V2,
      skipReplayCheck: true,
    });
    expect(Buffer.from(verified)).toEqual(payload);

    // Flip 1 character in ML-DSA-65 signature -> rejected even though Ed25519 is intact
    const corruptMl = structuredClone(env);
    corruptMl.signatures.mldsa65_b64u =
      (corruptMl.signatures.mldsa65_b64u[0] === 'A' ? 'B' : 'A') +
      corruptMl.signatures.mldsa65_b64u.slice(1);
    expect(() =>
      verifyEnvelopeV2(corruptMl, kp.publicBundle, {
        expectedDomainCtx: DOMAIN_PLUGIN_V2,
        minCryptoProfile: PROFILE_HYBRID_V2,
        skipReplayCheck: true,
      }),
    ).toThrow(PqcVerifyError);

    // Flip 1 character in Ed25519 signature -> rejected even though ML-DSA-65 is intact
    const corruptEd = structuredClone(env);
    corruptEd.signatures.ed25519_b64u =
      (corruptEd.signatures.ed25519_b64u[0] === 'A' ? 'B' : 'A') +
      corruptEd.signatures.ed25519_b64u.slice(1);
    expect(() =>
      verifyEnvelopeV2(corruptEd, kp.publicBundle, {
        expectedDomainCtx: DOMAIN_PLUGIN_V2,
        minCryptoProfile: PROFILE_HYBRID_V2,
        skipReplayCheck: true,
      }),
    ).toThrow(PqcVerifyError);
  });
});
