export type Permission =
  | 'playlist.switch'
  | 'template.load'
  | 'zone.audio'
  | 'wayfinder.open'
  | 'events.emit'
  | 'storage.kv'
  | 'network.http'
  | 'locale.set'
  | 'sensors.read'
  | 'sensors.emit'
  | 'ai.vision.anonymous'
  | 'ai.voice.local'
  | 'videowall.sync'
  | 'mqtt.publish'
  | 'media.ingest';

export interface AnonymousAudiencePayload {
  zoneId?: string;
  occupancyCount: number;
  dwellMsAvg: number;
}

export interface VoiceIntentPayload {
  intent: string;
  zoneId?: string;
}

export interface HardwareSensorPayload {
  sensorKind: 'proximity' | 'ambient';
  proximityCm?: number;
  ambientLux?: number;
  zoneId?: string;
}

export type TransportKind = 'native' | 'postMessage' | 'deeplink';

export interface WhySignageContext {
  deviceId: string;
  workspaceId: string;
  zoneId: string;
  locale: string;
  allowedPermissions: Permission[];
  config: Record<string, unknown>;
}

export interface BridgeMessage {
  id: string;
  type: 'command' | 'event' | 'response';
  action: string;
  payload: Record<string, unknown>;
  timestampUtc: string;
}

export interface BridgeTransport {
  readonly kind: TransportKind;
  send(message: BridgeMessage, deeplinkUri?: string): Promise<unknown>;
  onEvent?(listener: (eventName: string, payload: Record<string, unknown>) => void): () => void;
}

export interface AudioTrackChangedPayload {
  title: string;
  artist: string;
  raw_icy_title?: string;
  source_id?: string;
  channel_id?: string;
  provider_name?: string;
  mode?: 'icy_live' | 'track_by_track' | 'offline_fallback';
  is_jingle?: boolean;
  started_at_utc?: string;
}

export interface WhySignageInitOptions {
  permissions?: Permission[];
  context?: Partial<WhySignageContext>;
  config?: Record<string, unknown>;
  transport?: BridgeTransport;
  timeoutMs?: number;
  /** Exact trusted embedding origin, configured by the administrator. */
  trustedParentOrigin?: string;
}

export interface HttpFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: string;
}

export interface VideowallSyncStatusPayload {
  groupId?: string;
  role?: 'master' | 'slave';
  driftMs?: number;
}

export class WhySignageError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'WhySignageError';
    this.code = code;
  }
}
