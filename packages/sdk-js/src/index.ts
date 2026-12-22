// SPDX-License-Identifier: MIT

import { DefaultBridgeTransport, encodeDeeplink, isTrustedParentMessage, resolveTrustedParentOrigin } from './bridge';
import {
  AnonymousAudiencePayload,
  AudioTrackChangedPayload,
  BridgeMessage,
  BridgeTransport,
  HardwareSensorPayload,
  HttpFetchOptions,
  Permission,
  VideowallSyncStatusPayload,
  VoiceIntentPayload,
  WhySignageContext,
  WhySignageError,
  WhySignageInitOptions,
} from './types';

export * from './types';
export { encodeDeeplink, DefaultBridgeTransport } from './bridge';

type EventHandler = (payload: Record<string, unknown>) => void;

const ALL_PERMISSIONS: Permission[] = [
  'playlist.switch',
  'template.load',
  'zone.audio',
  'wayfinder.open',
  'events.emit',
  'storage.kv',
  'network.http',
  'locale.set',
  'sensors.read',
  'sensors.emit',
  'ai.vision.anonymous',
  'ai.voice.local',
  'videowall.sync',
  'mqtt.publish',
  'media.ingest',
];

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ws_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export class WhySignageClient {
  readonly version = '2.28.0';
  readonly __initialized = true;

  private context: WhySignageContext = {
    deviceId: 'unpaired',
    workspaceId: 'default',
    zoneId: 'main',
    locale: 'en-US',
    allowedPermissions: [...ALL_PERMISSIONS],
    config: {},
  };

  private transport: BridgeTransport;
  private unbindTransportEvents?: () => void;
  private lastAudioTrack: AudioTrackChangedPayload | null = null;
  private readonly listeners = new Map<string, Set<EventHandler>>();
  private readonly localKv = new Map<string, string>();
  private messageBridgeBound = false;
  private trustedParentOrigin?: string;

  constructor(options: WhySignageInitOptions = {}) {
    this.context.config = this.readInitialConfig();
    this.trustedParentOrigin = resolveTrustedParentOrigin(options.trustedParentOrigin);
    this.transport = options.transport ?? new DefaultBridgeTransport(options.timeoutMs, options.trustedParentOrigin);
    this.bindTransportEvents();
    this.bindWindowMessageBridge();
    this.init(options);
  }

  private readInitialConfig(): Record<string, unknown> {
    const merged: Record<string, unknown> = {};
    if (typeof window === 'undefined') {
      return merged;
    }
    try {
      const qs = new URLSearchParams(window.location?.search || '');
      qs.forEach((value, key) => {
        if (key && value !== undefined) {
          merged[key] = value;
        }
      });
    } catch {
      // Ignore malformed location search parameters
    }
    const win = window as unknown as {
      __WHYSIGNAGE_CONTEXT__?: { config?: unknown };
      __WHYSIGNAGE_CONFIG__?: unknown;
    };
    if (win.__WHYSIGNAGE_CONTEXT__?.config && typeof win.__WHYSIGNAGE_CONTEXT__.config === 'object') {
      Object.assign(merged, win.__WHYSIGNAGE_CONTEXT__.config as Record<string, unknown>);
    }
    if (win.__WHYSIGNAGE_CONFIG__ && typeof win.__WHYSIGNAGE_CONFIG__ === 'object') {
      Object.assign(merged, win.__WHYSIGNAGE_CONFIG__ as Record<string, unknown>);
    }
    return merged;
  }

  private emitLocalEvent(eventName: string, payload: Record<string, unknown>): void {
    const handlers = this.listeners.get(eventName);
    if (handlers) {
      for (const handler of handlers) {
        try {
          handler(payload);
        } catch {
          // Isolate listener errors
        }
      }
    }
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent(`whysignage:${eventName}`, { detail: payload }));
      } catch {
        // Ignore non-browser dispatch errors
      }
    }
  }

  private bindWindowMessageBridge(): void {
    if (this.messageBridgeBound || typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }
    this.messageBridgeBound = true;
    window.addEventListener('message', (ev: MessageEvent) => {
      if (!isTrustedParentMessage(ev, this.trustedParentOrigin)) return;
      const data = ev?.data as { type?: unknown; config?: unknown; payload?: unknown } | null;
      if (!data || typeof data !== 'object' || typeof data.type !== 'string') return;
      if (data.type === 'whysignage:plugin_config' && data.config && typeof data.config === 'object' && !Array.isArray(data.config)) {
        const next = this.setConfig(data.config as Record<string, unknown>);
        this.emitLocalEvent('config', next);
        return;
      }
      if (data.type === 'whysignage:barcode_scanned' || data.type === 'whysignage:scan_result') {
        const payload =
          data.payload && typeof data.payload === 'object' && !Array.isArray(data.payload)
            ? (data.payload as Record<string, unknown>)
            : {};
        this.emitLocalEvent(data.type.slice('whysignage:'.length), payload);
        return;
      }
      if (data.type === 'whysignage:eco_power_state' || data.type === 'whysignage:playlist_switch') {
        const payload =
          data.payload && typeof data.payload === 'object' && !Array.isArray(data.payload)
            ? (data.payload as Record<string, unknown>)
            : {};
        this.emitLocalEvent(data.type.slice('whysignage:'.length), payload);
      }
    });
  }

  private bindTransportEvents(): void {
    this.unbindTransportEvents?.();
    this.unbindTransportEvents = this.transport.onEvent?.((eventName, payload) => {
      if (eventName === 'audio.track_changed') {
        this.lastAudioTrack = payload as unknown as AudioTrackChangedPayload;
      }
      this.emitLocalEvent(eventName, payload);
    });
  }

  init(options: WhySignageInitOptions = {}): WhySignageContext {
    if (options.transport) {
      this.transport = options.transport;
      this.bindTransportEvents();
    }
    if (options.trustedParentOrigin !== undefined) {
      this.trustedParentOrigin = resolveTrustedParentOrigin(options.trustedParentOrigin);
      if (this.transport instanceof DefaultBridgeTransport) {
        this.transport.setTrustedParentOrigin(options.trustedParentOrigin);
      }
    }
    const allowed = options.permissions ?? options.context?.allowedPermissions ?? this.context.allowedPermissions;
    const mergedConfig = {
      ...this.context.config,
      ...(options.context?.config ?? {}),
      ...(options.config ?? {}),
    };
    this.context = {
      ...this.context,
      ...options.context,
      allowedPermissions: [...allowed],
      config: mergedConfig,
    };
    return this.getContext();
  }

  getContext(): WhySignageContext {
    return {
      ...this.context,
      allowedPermissions: [...this.context.allowedPermissions],
      config: { ...this.context.config },
    };
  }

  getConfig(): Record<string, unknown> {
    return { ...this.context.config };
  }

  setConfig(next: Record<string, unknown>): Record<string, unknown> {
    this.context = {
      ...this.context,
      config: { ...this.context.config, ...next },
    };
    return this.getConfig();
  }

  on(name: string, handler: EventHandler): () => void {
    return this.events.on(name, handler);
  }

  emitEvent(name: string, meta?: Record<string, unknown> | string): Promise<unknown> {
    return this.events.emit(name, meta);
  }

  private assertPermission(permission: Permission): void {
    if (!this.context.allowedPermissions.includes(permission)) {
      throw new WhySignageError(
        'PERMISSION_DENIED',
        `Plugin is not permitted to invoke '${permission}'. Check plugin.json and zone allowlist.`
      );
    }
  }

  private async dispatch(
    permission: Permission,
    action: string,
    payload: Record<string, unknown>,
    deeplinkUri?: string
  ): Promise<unknown> {
    this.assertPermission(permission);
    const msg: BridgeMessage = {
      id: createMessageId(),
      type: 'command',
      action,
      payload,
      timestampUtc: new Date().toISOString(),
    };
    return this.transport.send(msg, deeplinkUri);
  }

  readonly playlist = {
    switch: (playlistId: string, zoneId?: string): Promise<unknown> => {
      // Preserve legacy (currentZone, playlist) calls while using the native SDK order.
      if (zoneId && playlistId === this.context.zoneId && zoneId !== this.context.zoneId) {
        [playlistId, zoneId] = [zoneId, playlistId];
      }
      const zone = zoneId ?? this.context.zoneId;
      const uri = encodeDeeplink('playlist/switch', { zone, id: playlistId });
      return this.dispatch(
        'playlist.switch',
        'playlist.switch',
        { id: playlistId, playlistId, zone, zoneId: zone },
        uri
      );
    },
  };

  readonly template = {
    load: (templateId: string, opts?: { timeoutSeconds?: number }): Promise<unknown> => {
      const uri = encodeDeeplink('template/load', {
        id: templateId,
        timeout: opts?.timeoutSeconds,
      });
      return this.dispatch(
        'template.load',
        'template.load',
        { templateId, timeoutSeconds: opts?.timeoutSeconds },
        uri
      );
    },
  };

  readonly zone = {
    setMuted: (zoneId: string, muted: boolean): Promise<unknown> => {
      const uri = encodeDeeplink('zone/mute', { zone: zoneId, muted });
      return this.dispatch('zone.audio', 'zone.mute', { zoneId, muted }, uri);
    },
    setVolume: (zoneId: string, volume: number): Promise<unknown> => {
      const clamped = Math.max(0, Math.min(100, Math.round(volume)));
      const uri = encodeDeeplink('zone/volume', { zone: zoneId, volume: clamped });
      return this.dispatch('zone.audio', 'zone.volume', { zoneId, volume: clamped }, uri);
    },
  };

  readonly wayfinder = {
    open: (destinationId: string, opts?: { buildingId?: string }): Promise<unknown> => {
      const buildingId = opts?.buildingId?.trim() || undefined;
      const uri = encodeDeeplink('wayfinder/open', {
        id: buildingId,
        dest: destinationId,
      });
      return this.dispatch(
        'wayfinder.open',
        'wayfinder.open',
        buildingId ? { destinationId, buildingId } : { destinationId },
        uri
      );
    },
  };

  readonly events = {
    emit: (name: string, meta?: Record<string, unknown> | string): Promise<unknown> => {
      const serializedMeta = typeof meta === 'string' ? meta : meta ? JSON.stringify(meta) : undefined;
      const uri = encodeDeeplink('event/emit', { name, meta: serializedMeta });
      const handlers = this.listeners.get(name);
      if (handlers) {
        const eventPayload = typeof meta === 'object' && meta !== null ? meta : { meta };
        for (const handler of handlers) {
          handler(eventPayload);
        }
      }
      return this.dispatch('events.emit', 'event.emit', { name, meta: meta ?? null }, uri);
    },
    on: (name: string, handler: EventHandler): (() => void) => {
      let set = this.listeners.get(name);
      if (!set) {
        set = new Set();
        this.listeners.set(name, set);
      }
      set.add(handler);
      return () => {
        set?.delete(handler);
      };
    },
  };

  readonly audio = {
    onTrackChanged: (handler: (track: AudioTrackChangedPayload) => void): (() => void) => {
      if (this.lastAudioTrack) {
        handler(this.lastAudioTrack);
      }
      return this.events.on('audio.track_changed', (payload) => {
        handler(payload as unknown as AudioTrackChangedPayload);
      });
    },
    getNowPlaying: async (): Promise<AudioTrackChangedPayload | null> => {
      if (this.lastAudioTrack) {
        return this.lastAudioTrack;
      }
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        const res = await this.transport.sendRequest('audio.getNowPlaying', {}, createMessageId());
        if (res && typeof res === 'object') {
          this.lastAudioTrack = res as AudioTrackChangedPayload;
          return this.lastAudioTrack;
        }
      }
      return null;
    },
  };

  readonly storage = {
    get: async (key: string): Promise<string | null> => {
      this.assertPermission('storage.kv');
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        const res = await this.transport.sendRequest('storage.get', { key }, createMessageId());
        if (typeof res === 'string') {
          this.localKv.set(key, res);
          return res;
        }
        if (typeof res === 'number' || typeof res === 'boolean') {
          const s = String(res);
          this.localKv.set(key, s);
          return s;
        }
        if (res === null || res === undefined) {
          this.localKv.delete(key);
          return null;
        }
        if (typeof res === 'object' && 'value' in (res as Record<string, unknown>)) {
          const val = (res as { value?: unknown }).value;
          if (val === null || val === undefined) {
            this.localKv.delete(key);
            return null;
          }
          const s = String(val);
          this.localKv.set(key, s);
          return s;
        }
      }
      const memVal = this.localKv.get(key);
      if (memVal !== undefined) return memVal;
      if (typeof window !== 'undefined') {
        try {
          const persisted = window.localStorage?.getItem(`whysignage_kv:${key}`);
          if (typeof persisted === 'string') {
            this.localKv.set(key, persisted);
            return persisted;
          }
        } catch {
          // Ignore storage access restrictions in private/sandboxed contexts.
        }
      }
      return null;
    },
    set: async (key: string, value: string): Promise<void> => {
      this.assertPermission('storage.kv');
      this.localKv.set(key, value);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage?.setItem(`whysignage_kv:${key}`, value);
        } catch {
          // Ignore storage quota/sandbox errors.
        }
      }
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        await this.transport.sendRequest('storage.set', { key, value }, createMessageId());
        return;
      }
      const uri = encodeDeeplink('storage/set', { key, value });
      try {
        await this.dispatch('storage.kv', 'storage.set', { key, value }, uri);
      } catch (err) {
        if (!(err instanceof WhySignageError && err.code === 'NO_TRANSPORT')) {
          throw err;
        }
      }
    },
    remove: async (key: string): Promise<void> => {
      this.assertPermission('storage.kv');
      this.localKv.delete(key);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage?.removeItem(`whysignage_kv:${key}`);
        } catch {
          // Ignore storage quota/sandbox errors.
        }
      }
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        await this.transport.sendRequest('storage.remove', { key }, createMessageId());
        return;
      }
      const uri = encodeDeeplink('storage/remove', { key });
      try {
        await this.dispatch('storage.kv', 'kv.remove', { key }, uri);
      } catch (err) {
        if (!(err instanceof WhySignageError && err.code === 'NO_TRANSPORT')) {
          throw err;
        }
      }
    },
    delete: async (key: string): Promise<void> => this.storage.remove(key),
    list: async (): Promise<string[]> => {
      this.assertPermission('storage.kv');
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        const res = await this.transport.sendRequest('storage.list', {}, createMessageId());
        if (Array.isArray(res)) {
          return res.map((k) => String(k));
        }
        if (
          res &&
          typeof res === 'object' &&
          Array.isArray((res as { keys?: unknown }).keys)
        ) {
          return ((res as { keys: unknown[] }).keys).map((k) => String(k));
        }
      }
      const keys = new Set<string>(this.localKv.keys());
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          for (let i = 0; i < window.localStorage.length; i++) {
            const k = window.localStorage.key(i);
            if (k && k.startsWith('whysignage_kv:')) {
              keys.add(k.slice('whysignage_kv:'.length));
            }
          }
        } catch {
          // Ignore storage access restrictions.
        }
      }
      return Array.from(keys).sort();
    },
    clear: async (): Promise<void> => {
      this.assertPermission('storage.kv');
      this.localKv.clear();
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          const toDelete: string[] = [];
          for (let i = 0; i < window.localStorage.length; i++) {
            const k = window.localStorage.key(i);
            if (k && k.startsWith('whysignage_kv:')) {
              toDelete.push(k);
            }
          }
          for (const k of toDelete) {
            window.localStorage.removeItem(k);
          }
        } catch {
          // Ignore storage quota/sandbox errors.
        }
      }
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        await this.transport.sendRequest('storage.clear', {}, createMessageId());
        return;
      }
      const uri = encodeDeeplink('storage/clear', {});
      try {
        await this.dispatch('storage.kv', 'kv.clear', {}, uri);
      } catch (err) {
        if (!(err instanceof WhySignageError && err.code === 'NO_TRANSPORT')) {
          throw err;
        }
      }
    },
  };

  readonly kv = this.storage;

  readonly contextApi = {
    get: (): WhySignageContext => this.getContext(),
  };

  readonly locale = {
    set: (lang: string): Promise<unknown> => {
      const normalized = lang.trim();
      const uri = encodeDeeplink('locale/set', { lang: normalized });
      this.context = { ...this.context, locale: normalized };
      return this.dispatch('locale.set', 'locale.set', { locale: normalized }, uri);
    },
  };

  readonly inactivity = {
    touch: (): Promise<unknown> => {
      const uri = encodeDeeplink('event/emit', { name: 'inactivity.touch' });
      return this.dispatch('events.emit', 'inactivity.touch', { atUtc: new Date().toISOString() }, uri);
    },
  };

  /**
   * Privacy-by-design GDPR-safe edge AI APIs: only strictly anonymous aggregates/intents are forwarded.
   */
  readonly ai = {
    getTelemetry: (): Promise<unknown> => {
      this.assertPermission('ai.vision.anonymous');
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        return this.transport.sendRequest('ai.getTelemetry', {}, createMessageId());
      }
      const uri = encodeDeeplink('ai/getTelemetry', {});
      return this.dispatch('ai.vision.anonymous', 'ai.getTelemetry', {}, uri);
    },
    reportAnonymousAudience: (payload: AnonymousAudiencePayload): Promise<unknown> => {
      const clean = {
        device_id: this.context.deviceId,
        zone_id: payload.zoneId ?? this.context.zoneId,
        sensor_kind: 'vision_anonymous' as const,
        occupancy_count: Math.max(0, Math.round(payload.occupancyCount)),
        dwell_ms_avg: Math.max(0, Math.round(payload.dwellMsAvg)),
        occurred_at_utc: new Date().toISOString(),
      };
      const uri = encodeDeeplink('ai/vision/anonymous', {
        zone: clean.zone_id,
        occupancy: clean.occupancy_count,
        dwell_ms: clean.dwell_ms_avg,
      });
      return this.dispatch('ai.vision.anonymous', 'ai.vision.anonymous', clean, uri);
    },
    reportPresence: (
      occupancyCount: number,
      dwellMsAvg = 0,
      extra?: { zoneId?: string }
    ): Promise<unknown> =>
      this.ai.reportAnonymousAudience({
        occupancyCount,
        dwellMsAvg,
        zoneId: extra?.zoneId,
      }),
    emitVoiceIntent: (payload: VoiceIntentPayload): Promise<unknown> => {
      const clean = {
        device_id: this.context.deviceId,
        zone_id: payload.zoneId ?? this.context.zoneId,
        sensor_kind: 'voice_local' as const,
        intent: payload.intent.trim().slice(0, 160),
        occurred_at_utc: new Date().toISOString(),
      };
      const uri = encodeDeeplink('ai/voice/local', {
        zone: clean.zone_id,
        intent: clean.intent,
      });
      return this.dispatch('ai.voice.local', 'ai.voice.local', clean, uri);
    },
  };

  readonly sensors = {
    getState: (): Promise<unknown> => {
      this.assertPermission('sensors.read');
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        return this.transport.sendRequest('sensors.getState', {}, createMessageId());
      }
      const uri = encodeDeeplink('sensors/getState', {});
      return this.dispatch('sensors.read', 'sensors.getState', {}, uri);
    },
    emitReading: (payload: HardwareSensorPayload): Promise<unknown> => {
      const clean: Record<string, unknown> = {
        device_id: this.context.deviceId,
        zone_id: payload.zoneId ?? this.context.zoneId,
        sensor_kind: payload.sensorKind,
        occurred_at_utc: new Date().toISOString(),
      };
      if (typeof payload.proximityCm === 'number') {
        clean.proximity_cm = Math.max(0, payload.proximityCm);
      }
      if (typeof payload.ambientLux === 'number') {
        clean.ambient_lux = Math.max(0, payload.ambientLux);
      }
      const uri = encodeDeeplink('sensors/read', {
        zone: clean.zone_id as string,
        kind: payload.sensorKind,
        proximity_cm: typeof clean.proximity_cm === 'number' ? clean.proximity_cm : undefined,
        ambient_lux: typeof clean.ambient_lux === 'number' ? clean.ambient_lux : undefined,
      });
      return this.dispatch('sensors.read', 'sensors.read', clean, uri);
    },
  };

  readonly http = {
    fetch: async (url: string, opts: HttpFetchOptions = {}): Promise<unknown> => {
      this.assertPermission('network.http');
      const trimmed = url.trim();
      let parsed: URL;
      try {
        parsed = new URL(trimmed);
      } catch {
        throw new WhySignageError('invalid_url', `Invalid HTTP URL: ${url}`);
      }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new WhySignageError(
          'invalid_url',
          `Unsupported URL protocol "${parsed.protocol}" (expected http: or https:)`
        );
      }
      const method = (opts.method ?? 'GET').toUpperCase();
      const payload: Record<string, unknown> = {
        url: parsed.toString(),
        method,
      };
      if (opts.headers) {
        payload.headers = opts.headers;
      }
      if (opts.body !== undefined) {
        payload.body = opts.body;
      }
      if (
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        return this.transport.sendRequest('http.fetch', payload, createMessageId());
      }
      const uri = encodeDeeplink('network/http', {
        url: parsed.toString(),
        method,
      });
      return this.dispatch('network.http', 'network.http', payload, uri);
    },
  };

  readonly network = {
    http: (opts: {
      url: string;
      method?: HttpFetchOptions['method'];
      headers?: Record<string, string>;
      body?: string;
    }): Promise<unknown> => this.http.fetch(opts.url, opts),
  };

  readonly videowall = {
    syncStatus: async (status: VideowallSyncStatusPayload = {}): Promise<unknown> => {
      this.assertPermission('videowall.sync');
      if (
        Object.keys(status).length === 0 &&
        this.transport instanceof DefaultBridgeTransport &&
        this.transport.hasNativeBridgeChannel()
      ) {
        return this.transport.sendRequest('videowall.syncStatus', {}, createMessageId());
      }
      const payload: Record<string, unknown> = {
        device_id: this.context.deviceId,
        zone_id: this.context.zoneId,
        occurred_at_utc: new Date().toISOString(),
      };
      if (status.groupId !== undefined) {
        payload.group_id = status.groupId;
      }
      if (status.role !== undefined) {
        payload.role = status.role;
      }
      if (typeof status.driftMs === 'number') {
        payload.drift_ms = status.driftMs;
      }
      const uri = encodeDeeplink('videowall/sync', {
        device: this.context.deviceId,
        group: status.groupId,
        role: status.role,
      });
      return this.dispatch('videowall.sync', 'videowall.sync', payload, uri);
    },
  };
}

export const WhySignage = new WhySignageClient();

if (typeof window !== 'undefined') {
  window.WhySignage = WhySignage;
}
