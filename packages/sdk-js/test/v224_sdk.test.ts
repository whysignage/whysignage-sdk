import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { WhySignageClient } from '../src/index';
import type { BridgeMessage, BridgeTransport } from '../src/types';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

class CaptureTransport implements BridgeTransport {
  readonly kind = 'native' as const;
  readonly calls: Array<{ message: BridgeMessage; deeplinkUri?: string }> = [];

  async send(message: BridgeMessage, deeplinkUri?: string): Promise<unknown> {
    this.calls.push({ message, deeplinkUri });
    return { ok: true };
  }
}

describe('v2.24 SDK enhancements, canonical schemas, and official HTML5 plugins', () => {
  it('supports buildingId on wayfinder.open and emits deeplinkUri on ai & sensors calls', async () => {
    const transport = new CaptureTransport();
    const client = new WhySignageClient({
      transport,
      context: { deviceId: 'dev-224', zoneId: 'kiosk-1' },
    });

    await client.wayfinder.open('sala-a', { buildingId: 'bldg-milano' });
    await client.ai.reportAnonymousAudience({ occupancyCount: 7, dwellMsAvg: 4800 });
    await client.ai.emitVoiceIntent({ intent: 'wayfinder:reception' });
    await client.sensors.emitReading({ sensorKind: 'proximity', proximityCm: 35 });

    expect(transport.calls[0].deeplinkUri).toBe(
      'whysignage://wayfinder/open?id=bldg-milano&dest=sala-a'
    );
    expect(transport.calls[0].message.payload).toMatchObject({
      destinationId: 'sala-a',
      buildingId: 'bldg-milano',
    });
    expect(transport.calls[1].deeplinkUri).toContain('whysignage://ai/vision/anonymous?');
    expect(transport.calls[2].deeplinkUri).toContain('whysignage://ai/voice/local?');
    expect(transport.calls[3].deeplinkUri).toContain('whysignage://sensors/read?');
  });

  it('persists KV storage to window.localStorage fallback safely', async () => {
    const store = new Map<string, string>();
    const prevWindow = (globalThis as Record<string, unknown>).window;
    (globalThis as Record<string, unknown>).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
    };
    try {
      const writer = new WhySignageClient({ permissions: ['storage.kv'] });
      await writer.storage.set('ha.broker', '10.0.0.5:1883');
      expect(store.get('whysignage_kv:ha.broker')).toBe('10.0.0.5:1883');

      const reader = new WhySignageClient({ permissions: ['storage.kv'] });
      expect(await reader.storage.get('ha.broker')).toBe('10.0.0.5:1883');
    } finally {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  });

  it('validates SignedRegistryEnvelope against registry.schema.json matching Go pkg/plugin/registry.go', () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(ajv);
    const schema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/registry.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const validate = ajv.compile(schema);

    const sampleEnvelope = {
      registry_bytes_b64: Buffer.from('{"version":1}', 'utf8').toString('base64'),
      signature_b64: crypto.randomBytes(64).toString('base64'),
      publisher_public_key_b64: crypto.randomBytes(32).toString('base64'),
    };
    expect(validate(sampleEnvelope)).toBe(true);
    expect(validate.errors).toBeNull();
  });

  it('ships interactive widgets and dashboards referencing bundled ./whysignage-sdk.iife.js', () => {
    const widgetPlugins = [
      'wayfinder',
      'wordpress',
      'grafana',
      'caldav',
      'ai-audience-counter',
      'ai-voice-kiosk',
      'radio-granellik',
    ];
    for (const slug of widgetPlugins) {
      const html = fs.readFileSync(path.join(repoRoot, 'plugins', slug, 'widget/index.html'), 'utf8');
      expect(html).toContain('./whysignage-sdk.iife.js');
      expect(html).toContain('WhySignage');
    }

    const dashPlugins = ['wayfinder', 'home-assistant', 'nextcloud', 'ai-audience-counter', 'radio-granellik'];
    for (const slug of dashPlugins) {
      const html = fs.readFileSync(path.join(repoRoot, 'plugins', slug, 'dashboard/index.html'), 'utf8');
      expect(html).toContain('./whysignage-sdk.iife.js');
      expect(html).toContain('WhySignage');
    }
  });
});
