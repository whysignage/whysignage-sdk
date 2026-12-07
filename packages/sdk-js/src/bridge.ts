import { BridgeMessage, BridgeTransport, WhySignageError } from './types';

declare global {
  interface Window {
    WhySignageBridge?: {
      postMessage(payload: string): void;
    };
    WhySignageNative?: {
      postMessage(payload: string): void;
    };
    __wsBridgeCallbacks?: Record<
      string,
      { resolve: (value: unknown) => void; reject: (err: Error) => void; timer: ReturnType<typeof setTimeout> }
    >;
    __wsBridgeResolve?: (id: string, err: unknown, result: unknown) => void;
    __wsBridgeEmit?: (eventName: string, payload?: Record<string, unknown>) => void;
    __wsBridgeEventSubscribers?: Set<(eventName: string, payload: Record<string, unknown>) => void>;
    __whysignageDeeplinkHandler?: (uri: string) => void;
    WhySignage?: unknown;
  }
}

export function encodeDeeplink(
  path: string,
  params: Record<string, string | number | boolean | undefined>
): string {
  const cleanPath = path.replace(/^\/+/, '');
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  }
  const qs = query.toString();
  return qs.length > 0 ? `whysignage://${cleanPath}?${qs}` : `whysignage://${cleanPath}`;
}

export class DefaultBridgeTransport implements BridgeTransport {
  readonly kind: 'native' | 'postMessage' | 'deeplink';
  private readonly pending = new Map<
    string,
    { resolve: (value: unknown) => void; reject: (err: Error) => void; timer: ReturnType<typeof setTimeout> }
  >();
  private readonly eventListeners = new Set<(eventName: string, payload: Record<string, unknown>) => void>();
  private readonly timeoutMs: number;

  constructor(timeoutMs = 5000) {
    this.timeoutMs = timeoutMs;

    if (typeof window !== 'undefined' && (window.WhySignageBridge?.postMessage || window.WhySignageNative?.postMessage)) {
      this.kind = 'native';
    } else if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      this.kind = 'postMessage';
    } else {
      this.kind = 'deeplink';
    }

    if (typeof window !== 'undefined') {
      const callbacks = window.__wsBridgeCallbacks ?? {};
      window.__wsBridgeCallbacks = callbacks;
      if (typeof window.__wsBridgeResolve !== 'function') {
        window.__wsBridgeResolve = (id: string, err: unknown, result: unknown) => {
          const entry = callbacks[id];
          if (!entry) return;
          clearTimeout(entry.timer);
          delete callbacks[id];
          if (err) {
            entry.reject(new WhySignageError('HOST_ERROR', typeof err === 'string' ? err : JSON.stringify(err)));
          } else {
            entry.resolve(result ?? null);
          }
        };
      }
      const subscribers = (window.__wsBridgeEventSubscribers ??= new Set());
      subscribers.add((eventName, payload) => {
        this.emitInboundEvent(eventName, payload);
      });
      if (typeof window.__wsBridgeEmit !== 'function') {
        window.__wsBridgeEmit = (eventName: string, payload: Record<string, unknown> = {}) => {
          for (const sub of window.__wsBridgeEventSubscribers ?? []) {
            sub(eventName, payload);
          }
        };
      }
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('message', (event: MessageEvent) => {
        const data = event.data as Partial<BridgeMessage> & {
          ok?: boolean;
          error?: string;
          result?: unknown;
          event?: string;
          name?: string;
        };
        if (!data) return;
        if (data.type === 'event' || (data.type as string) === 'whysignage:event') {
          const eventName = data.action || data.event || data.name;
          if (eventName) {
            const payload =
              data.payload && typeof data.payload === 'object' ? (data.payload as Record<string, unknown>) : {};
            this.emitInboundEvent(eventName, payload);
          }
          return;
        }
        if (data.type !== 'response' || !data.id) return;
        const entry = this.pending.get(data.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        this.pending.delete(data.id);
        if (data.ok === false) {
          entry.reject(new WhySignageError('HOST_ERROR', data.error ?? 'Host rejected command'));
        } else {
          entry.resolve(data.result ?? data.payload ?? null);
        }
      });
    }
  }

  private emitInboundEvent(eventName: string, payload: Record<string, unknown>): void {
    for (const listener of this.eventListeners) {
      listener(eventName, payload);
    }
  }

  onEvent(listener: (eventName: string, payload: Record<string, unknown>) => void): () => void {
    this.eventListeners.add(listener);
    return () => {
      this.eventListeners.delete(listener);
    };
  }

  hasNativeBridgeChannel(): boolean {
    return typeof window !== 'undefined' && typeof window.WhySignageBridge?.postMessage === 'function';
  }

  async sendRequest(action: string, params: Record<string, unknown>, messageId: string): Promise<unknown> {
    if (typeof window === 'undefined') {
      return { dispatched: true, action, params };
    }
    const bridge = window.WhySignageBridge;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      throw new WhySignageError('NO_TRANSPORT', 'WhySignageBridge is not available.');
    }
    const callbacks = (window.__wsBridgeCallbacks ??= {});
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        delete callbacks[messageId];
        reject(new WhySignageError('HOST_TIMEOUT', `Timed out waiting for bridge response (${action})`));
      }, this.timeoutMs);
      callbacks[messageId] = { resolve, reject, timer };
      bridge.postMessage(JSON.stringify({ action, params, requestId: messageId }));
    });
  }

  async send(message: BridgeMessage, deeplinkUri?: string): Promise<unknown> {
    if (typeof window === 'undefined') {
      return { dispatched: true, uri: deeplinkUri ?? null, message };
    }

    if (window.WhySignageBridge?.postMessage) {
      window.WhySignageBridge.postMessage(JSON.stringify({ ...message, deeplinkUri }));
      return { dispatched: true, transport: 'native', uri: deeplinkUri };
    }

    if (window.WhySignageNative?.postMessage) {
      window.WhySignageNative.postMessage(JSON.stringify({ ...message, deeplinkUri }));
      return { dispatched: true, transport: 'native', uri: deeplinkUri };
    }

    if (window.parent && window.parent !== window) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this.pending.delete(message.id);
          resolve({ dispatched: true, transport: 'postMessage', uri: deeplinkUri });
        }, Math.min(this.timeoutMs, 250));

        this.pending.set(message.id, { resolve, reject, timer });
        window.parent.postMessage({ source: 'whysignage-sdk', ...message, deeplinkUri }, '*');
      });
    }

    if (deeplinkUri) {
      if (window.__whysignageDeeplinkHandler) {
        window.__whysignageDeeplinkHandler(deeplinkUri);
      } else if (typeof window.location !== 'undefined') {
        try {
          window.location.assign(deeplinkUri);
        } catch {
          // Ignore navigation errors in headless/sandbox environments.
        }
      }
      return { dispatched: true, transport: 'deeplink', uri: deeplinkUri };
    }

    throw new WhySignageError('NO_TRANSPORT', 'No supported WhySignage host bridge transport available.');
  }
}
