export type Permission =
  | 'playlist.switch'
  | 'template.load'
  | 'zone.audio'
  | 'wayfinder.open'
  | 'events.emit'
  | 'storage.kv'
  | 'network.http'
  | 'locale.set';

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
}

export interface WhySignageInitOptions {
  permissions?: Permission[];
  context?: Partial<WhySignageContext>;
  transport?: BridgeTransport;
  timeoutMs?: number;
}

export class WhySignageError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'WhySignageError';
    this.code = code;
  }
}
