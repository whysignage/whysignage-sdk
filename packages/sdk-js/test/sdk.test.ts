import { describe, expect, it, vi } from 'vitest';
import {
  BridgeMessage,
  BridgeTransport,
  WhySignageClient,
  WhySignageError,
  encodeDeeplink,
} from '../src/index';

class MockTransport implements BridgeTransport {
  readonly kind = 'native' as const;
  readonly calls: Array<{ message: BridgeMessage; deeplinkUri?: string }> = [];

  async send(message: BridgeMessage, deeplinkUri?: string): Promise<unknown> {
    this.calls.push({ message, deeplinkUri });
    return { ok: true };
  }
}

describe('WhySignageClient', () => {
  it('encodes standard whysignage:// deeplink URIs', () => {
    expect(encodeDeeplink('playlist/switch', { zone: 'main', id: 'promo_estate' })).toBe(
      'whysignage://playlist/switch?zone=main&id=promo_estate'
    );
    expect(encodeDeeplink('template/load', { id: 'kiosk_menu', timeout: 120 })).toBe(
      'whysignage://template/load?id=kiosk_menu&timeout=120'
    );
    expect(encodeDeeplink('zone/mute', { zone: 'video_1', muted: false })).toBe(
      'whysignage://zone/mute?zone=video_1&muted=false'
    );
    expect(encodeDeeplink('wayfinder/open', { dest: 'sala_conferenze' })).toBe(
      'whysignage://wayfinder/open?dest=sala_conferenze'
    );
  });

  it('dispatches allowed commands through the configured transport', async () => {
    const transport = new MockTransport();
    const client = new WhySignageClient({
      transport,
      permissions: ['playlist.switch', 'zone.audio', 'events.emit'],
      context: { deviceId: 'dev-1', zoneId: 'zone-a' },
    });

    await client.playlist.switch('zone-a', 'summer-2026');
    await client.zone.setMuted('zone-a', true);
    await client.zone.setVolume('zone-a', 140);

    expect(transport.calls).toHaveLength(3);
    expect(transport.calls[0].deeplinkUri).toBe(
      'whysignage://playlist/switch?zone=zone-a&id=summer-2026'
    );
    expect(transport.calls[1].deeplinkUri).toBe('whysignage://zone/mute?zone=zone-a&muted=true');
    expect(transport.calls[2].message.payload.volume).toBe(100);
  });

  it('rejects disallowed actions with PERMISSION_DENIED', async () => {
    const transport = new MockTransport();
    const client = new WhySignageClient({
      transport,
      permissions: ['events.emit'],
    });

    await expect(client.template.load('admin_panel')).rejects.toThrowError(WhySignageError);
    await expect(client.template.load('admin_panel')).rejects.toMatchObject({
      code: 'PERMISSION_DENIED',
    });
    expect(transport.calls).toHaveLength(0);
  });

  it('notifies local event listeners and stores KV state when allowed', async () => {
    const transport = new MockTransport();
    const client = new WhySignageClient({
      transport,
      permissions: ['events.emit', 'storage.kv'],
    });

    const listener = vi.fn();
    const unsubscribe = client.events.on('button_cta_clicked', listener);
    await client.events.emit('button_cta_clicked', { offer: 'offerta_1' });
    expect(listener).toHaveBeenCalledWith({ offer: 'offerta_1' });
    unsubscribe();

    await client.storage.set('ticker_speed', 'fast');
    expect(await client.storage.get('ticker_speed')).toBe('fast');
  });

  it('supports v0.2 locale.set and inactivity.touch commands', async () => {
    const transport = new MockTransport();
    const client = new WhySignageClient({
      transport,
      permissions: ['locale.set', 'events.emit'],
    });

    await client.locale.set('ar');
    await client.inactivity.touch();

    expect(client.getContext().locale).toBe('ar');
    expect(transport.calls[0].deeplinkUri).toBe('whysignage://locale/set?lang=ar');
    expect(transport.calls[1].deeplinkUri).toBe('whysignage://event/emit?name=inactivity.touch');
  });
});
