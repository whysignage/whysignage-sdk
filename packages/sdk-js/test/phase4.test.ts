import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it, vi } from 'vitest';
import { WhySignageClient, WhySignageError } from '../src/index';
import type { BridgeMessage, BridgeTransport } from '../src/types';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

function loadJson(relPath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relPath), 'utf8')) as Record<string, unknown>;
}

describe('Phase 4 AI Edge schemas, plugin manifests, and SDK', () => {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  const pluginSchema = loadJson('schemas/plugin.schema.json');
  const sensorSchema = loadJson('schemas/edge-sensor-event.schema.json');
  const validatePlugin = ajv.compile(pluginSchema);
  const validateSensor = ajv.compile(sensorSchema);

  it.each(['ai-audience-counter', 'ai-voice-kiosk'])('validates plugins/%s/plugin.json', (dir) => {
    const manifest = loadJson(`plugins/${dir}/plugin.json`);
    expect(validatePlugin(manifest)).toBe(true);
    expect(validatePlugin.errors).toBeNull();
  });

  it('enforces GDPR-safe anonymous schema and rejects PII attributes', () => {
    const anonymous = {
      device_id: 'dev-kiosk-1',
      zone_id: 'main',
      sensor_kind: 'vision_anonymous',
      occupancy_count: 3,
      dwell_ms_avg: 4200,
      occurred_at_utc: '2026-11-26T15:00:00Z',
    };
    expect(validateSensor(anonymous)).toBe(true);

    const piiAttempt = {
      ...anonymous,
      face_image: 'data:image/jpeg;base64,...',
    };
    expect(validateSensor(piiAttempt)).toBe(false);
  });

  it('enforces permissions on WhySignageClient.ai and sensors APIs', async () => {
    const sent: BridgeMessage[] = [];
    const mockTransport: BridgeTransport = {
      kind: 'native',
      send: vi.fn(async (msg) => {
        sent.push(msg);
        return { ok: true };
      }),
    };

    const allowed = new WhySignageClient({
      permissions: ['ai.vision.anonymous', 'ai.voice.local', 'sensors.read'],
      context: { deviceId: 'dev-1', zoneId: 'lobby' },
      transport: mockTransport,
    });

    await allowed.ai.reportAnonymousAudience({ occupancyCount: 4, dwellMsAvg: 3500 });
    await allowed.ai.emitVoiceIntent({ intent: 'wayfinder:bldg-hq' });
    await allowed.sensors.emitReading({ sensorKind: 'proximity', proximityCm: 45 });

    expect(sent).toHaveLength(3);
    expect(sent[0].payload.occupancy_count).toBe(4);
    expect(sent[1].payload.intent).toBe('wayfinder:bldg-hq');
    expect(sent[2].payload.proximity_cm).toBe(45);

    const denied = new WhySignageClient({
      permissions: ['events.emit'],
      transport: mockTransport,
    });
    await expect(denied.ai.reportAnonymousAudience({ occupancyCount: 1, dwellMsAvg: 500 })).rejects.toThrow(WhySignageError);
  });
});
