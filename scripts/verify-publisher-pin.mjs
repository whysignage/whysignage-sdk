#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { assertApprovedPublisher, publisherFingerprints, validateApprovedPublisher } from './lib/publisher-pin.mjs';

const args = process.argv.slice(2);
const fingerprintOnly = args[0] === '--fingerprints';
const input = fingerprintOnly ? args[1] : args[0];
if (!input || args.length !== 2) {
  throw new Error('Usage: node scripts/verify-publisher-pin.mjs [--fingerprints] registry.pubkeys.json OR: node scripts/verify-publisher-pin.mjs registry.pubkeys.json approved-publisher.json');
}
const document = JSON.parse(readFileSync(input, 'utf8'));
const { key_id: keyId, publisher_bundle: releaseBundle, official_release: official } = document;
const bundle = releaseBundle ?? (fingerprintOnly ? document : undefined);
if (!bundle || bundle.key_id !== keyId) throw new Error('Registry public bundle key IDs are inconsistent');
if (fingerprintOnly) {
  console.log(JSON.stringify({ key_id: keyId, ...publisherFingerprints(bundle) }));
} else {
  if (official !== true) throw new Error('Not an official registry release');
  const approved = validateApprovedPublisher(JSON.parse(readFileSync(args[1], 'utf8')));
  const actual = assertApprovedPublisher(approved, bundle);
  console.log(JSON.stringify({ key_id: keyId, ...actual }));
}
