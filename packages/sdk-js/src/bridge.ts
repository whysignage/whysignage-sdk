import { BridgeMessage, BridgeTransport, WhySignageError } from './types';

declare global {
  interface Window {
    WhySignageNative?: {
      postMessage(payload: string): void;
    };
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
  private readonly timeoutMs: number;

  constructor(timeoutMs = 5000) {
    this.timeoutMs = timeoutMs;

    if (typeof window !== 'undefined' && window.WhySignageNative?.postMessage) {
      this.kind = 'native';
    } else if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      this.kind = 'postMessage';
    } else {
      this.kind = 'deeplink';
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('message', (event: MessageEvent) => {
        const data = event.data as Partial<BridgeMessage> & { ok?: boolean; error?: string; result?: unknown };
        if (!data || data.type !== 'response' || !data.id) return;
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

  async send(message: BridgeMessage, deeplinkUri?: string): Promise<unknown> {
    if (typeof window === 'undefined') {
      return { dispatched: true, uri: deeplinkUri ?? null, message };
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
