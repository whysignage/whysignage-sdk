import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

class MockElement {
  tagName: string;
  id: string;
  className = '';
  style: Record<string, string> = {};
  children: MockElement[] = [];
  private _text = '';
  private _html = '';

  constructor(tagName: string, id = '') {
    this.tagName = tagName.toUpperCase();
    this.id = id;
  }

  get textContent(): string {
    if (this.children.length > 0) {
      return this.children.map((c) => c.textContent).join(' ');
    }
    return this._text;
  }

  set textContent(v: string) {
    this.children = [];
    this._text = String(v ?? '');
    this._html = this._text;
  }

  get innerHTML(): string {
    if (this.children.length > 0) {
      return this.children
        .map((c) => `<${c.tagName.toLowerCase()} class="${c.className}">${c.innerHTML}</${c.tagName.toLowerCase()}>`)
        .join('');
    }
    return this._html;
  }

  set innerHTML(v: string) {
    this.children = [];
    this._html = String(v ?? '');
    this._text = this._html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  replaceChildren(...nodes: MockElement[]): void {
    this.children = [...nodes];
    this._text = '';
    this._html = '';
  }
}

interface MockResponsePlan {
  status?: number;
  body?: unknown;
  invalidJSON?: boolean;
  networkError?: boolean;
}

function extractInlineWidgetScript(relPath: string): string {
  const html = fs.readFileSync(path.join(repoRoot, relPath), 'utf8');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    if (/\bsrc\s*=/i.test(match[1] ?? '')) continue;
    const body = (match[2] ?? '').trim();
    if (body) return body;
  }
  throw new Error(`No inline script found in ${relPath}`);
}

async function flushMicrotasks(rounds = 16): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await Promise.resolve();
  }
}

function mountWidgetSandbox(relPath: string, initialConfig: Record<string, unknown>, initialPlan: MockResponsePlan) {
  const scriptSource = extractInlineWidgetScript(relPath);
  const storage = new Map<string, string>();
  const elements = new Map<string, MockElement>();
  const getEl = (id: string) => {
    let el = elements.get(id);
    if (!el) {
      el = new MockElement('div', id);
      elements.set(id, el);
    }
    return el;
  };
  const docElement = { lang: 'en', dir: 'ltr' };
  const sdkListeners: Record<string, Array<(payload: unknown) => void>> = {};
  const winListeners: Record<string, Array<(ev: unknown) => void>> = {};
  const intervals: Array<() => void> = [];
  const switchedPlaylists: Array<{ id: string; zone: string }> = [];
  let config: Record<string, unknown> = { ...initialConfig };
  let plan: MockResponsePlan = { ...initialPlan };

  const localStorage = {
    getItem: (k: string) => (storage.has(k) ? storage.get(k)! : null),
    setItem: (k: string, v: string) => {
      storage.set(k, String(v));
    },
    removeItem: (k: string) => {
      storage.delete(k);
    },
  };

  const sdk = {
    init: () => undefined,
    getConfig: () => config,
    getContext: () => ({ locale: String(config.locale ?? 'it'), zoneId: 'main' }),
    storage: {
      get: async () => null,
    },
    events: {
      on: (ev: string, fn: (payload: unknown) => void) => {
        sdkListeners[ev] = sdkListeners[ev] || [];
        sdkListeners[ev].push(fn);
      },
    },
    playlist: {
      switch: async (id: string, zone: string) => {
        switchedPlaylists.push({ id, zone });
        return { dispatched: true };
      },
    },
  };

  const windowObj: Record<string, unknown> = {
    WhySignage: sdk,
    location: { search: '', origin: 'https://signage.example.test' },
    addEventListener: (ev: string, fn: (e: unknown) => void) => {
      winListeners[ev] = winListeners[ev] || [];
      winListeners[ev].push(fn);
    },
  };

  const fetchMock = async () => {
    const cur = plan;
    if (cur.networkError) {
      throw new Error('Failed to fetch');
    }
    const status = cur.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => {
        if (cur.invalidJSON) throw new SyntaxError('Unexpected token');
        return cur.body;
      },
    };
  };

  const ctx = vm.createContext({
    window: windowObj,
    document: {
      documentElement: docElement,
      getElementById: getEl,
      createElement: (tag: string) => new MockElement(tag),
    },
    navigator: { language: 'it-IT' },
    localStorage,
    URLSearchParams,
    fetch: fetchMock,
    setInterval: (fn: () => void) => {
      intervals.push(fn);
      return intervals.length;
    },
    clearInterval: () => undefined,
    setTimeout: () => 1,
    clearTimeout: () => undefined,
  });

  vm.runInContext(scriptSource, ctx, { filename: relPath });

  return {
    outEl: getEl('out'),
    docElement,
    storage,
    switchedPlaylists,
    setPlan: (next: MockResponsePlan) => {
      plan = { ...next };
    },
    setLocale: (locale: string) => {
      config = { ...config, locale };
      for (const fn of sdkListeners['locale.changed'] ?? []) {
        fn({ locale });
      }
    },
    triggerPoll: async () => {
      for (const fn of [...intervals]) {
        fn();
      }
      await flushMicrotasks();
    },
  };
}

describe('Room Signage & Smart Hours Duty HTTP 404 unavailable and recovery regression', () => {
  it('renders localized unavailable on HTTP 404 in room-signage and recovers on valid data', async () => {
    const box = mountWidgetSandbox(
      'plugins/room-signage/widget/index.html',
      { room_slug: 'sala-leonardo', locale: 'it' },
      { status: 404, body: { error: 'room not found' } },
    );
    await flushMicrotasks();

    // Must NOT serve fake FREE / LIBERA / Available for booking on HTTP 404
    expect(box.outEl.textContent).toContain('NON DISPONIBILE');
    expect(box.outEl.textContent).toContain('Stato sala non disponibile');
    expect(box.outEl.textContent).not.toContain('LIBERA');
    expect(box.outEl.textContent).not.toContain('FREE');
    expect(box.outEl.textContent).not.toContain('Available for booking');
    expect(box.storage.has('ws_sdk_room_sala-leonardo')).toBe(false);

    // Locale switching & RTL while unavailable
    box.setLocale('en');
    expect(box.outEl.textContent).toContain('UNAVAILABLE');
    expect(box.outEl.textContent).not.toContain('Available for booking');
    box.setLocale('ja');
    expect(box.outEl.textContent).toContain('利用不可');
    box.setLocale('ar');
    expect(box.outEl.textContent).toContain('غير متاح');
    expect(box.docElement.dir).toBe('rtl');
    box.setLocale('it');

    // Recover when valid room payload arrives
    box.setPlan({
      status: 200,
      body: { room: { name: 'Sala Leonardo' }, status: 'free', timeline_24h: [] },
    });
    await box.triggerPoll();
    expect(box.outEl.textContent).toContain('Sala Leonardo');
    expect(box.outEl.textContent).toContain('LIBERA');
    expect(box.outEl.textContent).toContain('Disponibile per prenotazione');
    expect(box.outEl.textContent).not.toContain('NON DISPONIBILE');
    expect(box.storage.has('ws_sdk_room_sala-leonardo')).toBe(true);

    // Offline network drop preserves valid cached timeline
    box.setPlan({ networkError: true });
    await box.triggerPoll();
    expect(box.outEl.textContent).toContain('LIBERA');

    // Explicit HTTP 404 after caching purges stale cache and shows localized unavailable
    box.setPlan({ status: 404, body: { error: 'room not found' } });
    await box.triggerPoll();
    expect(box.outEl.textContent).toContain('NON DISPONIBILE');
    expect(box.outEl.textContent).not.toContain('LIBERA');
    expect(box.storage.has('ws_sdk_room_sala-leonardo')).toBe(false);

    // Recover again to BUSY when active meeting is present
    const now = Date.now();
    box.setPlan({
      status: 200,
      body: {
        room: { name: 'Sala Leonardo' },
        status: 'busy',
        timeline_24h: [
          {
            uid: 'ev-1',
            title: 'Architecture Sync',
            start_utc: new Date(now - 60_000).toISOString(),
            end_utc: new Date(now + 600_000).toISOString(),
          },
        ],
      },
    });
    await box.triggerPoll();
    expect(box.outEl.textContent).toContain('OCCUPATA');
    expect(box.outEl.textContent).toContain('Architecture Sync');
    expect(box.outEl.textContent).not.toContain('NON DISPONIBILE');
  });

  it('renders localized unavailable on HTTP 404 in smart-hours-duty and recovers on valid data', async () => {
    const box = mountWidgetSandbox(
      'plugins/smart-hours-duty/widget/index.html',
      { hours_slug: 'farmacia-centrale', locale: 'it' },
      { status: 404, body: { error: 'hours duty config not found' } },
    );
    await flushMicrotasks();

    // Must NOT serve fake CHIUSO / CLOSED on HTTP 404
    expect(box.outEl.innerHTML).toContain('hr-badge unavailable');
    expect(box.outEl.textContent).toContain('NON DISPONIBILE');
    expect(box.outEl.textContent).toContain('Orari e turni non disponibili');
    expect(box.outEl.textContent).not.toContain('CHIUSO');
    expect(box.outEl.textContent).not.toContain('CLOSED');
    expect(box.outEl.textContent).not.toContain('APERTO');
    expect(box.outEl.textContent).not.toContain('Orario ordinario attivo');
    expect(box.storage.has('ws_sdk_hours_farmacia-centrale')).toBe(false);
    expect(box.switchedPlaylists).toHaveLength(0);

    // Locale switching & RTL while unavailable
    box.setLocale('en');
    expect(box.outEl.textContent).toContain('UNAVAILABLE');
    expect(box.outEl.textContent).not.toContain('CLOSED');
    box.setLocale('ja');
    expect(box.outEl.textContent).toContain('利用不可');
    expect(box.outEl.textContent).not.toContain('閉店');
    box.setLocale('ar');
    expect(box.outEl.textContent).toContain('غير متاح');
    expect(box.docElement.dir).toBe('rtl');
    box.setLocale('it');

    // Recover when valid open state arrives
    box.setPlan({
      status: 200,
      body: {
        name: 'Farmacia Centrale',
        is_open: true,
        local_time: '10:15',
        reason: 'open_regular_hours',
        active_playlist_id: 'pl-open',
        upcoming_shifts: [],
      },
    });
    await box.triggerPoll();
    expect(box.outEl.innerHTML).toContain('hr-badge open');
    expect(box.outEl.textContent).toContain('Farmacia Centrale');
    expect(box.outEl.textContent).toContain('APERTO');
    expect(box.outEl.textContent).not.toContain('NON DISPONIBILE');
    expect(box.switchedPlaylists).toEqual([{ id: 'pl-open', zone: 'main' }]);
    expect(box.storage.has('ws_sdk_hours_farmacia-centrale')).toBe(true);

    // Explicit HTTP 404 after caching purges stale cache and shows localized unavailable
    box.setPlan({ status: 404, body: { error: 'hours duty config not found' } });
    await box.triggerPoll();
    expect(box.outEl.innerHTML).toContain('hr-badge unavailable');
    expect(box.outEl.textContent).toContain('NON DISPONIBILE');
    expect(box.outEl.textContent).not.toContain('APERTO');
    expect(box.outEl.textContent).not.toContain('CHIUSO');
    expect(box.storage.has('ws_sdk_hours_farmacia-centrale')).toBe(false);

    // Recover again when valid closed on-duty state arrives
    box.setPlan({
      status: 200,
      body: {
        name: 'Farmacia Centrale',
        is_open: false,
        reason: 'public_holiday',
        holiday_name: 'Natale',
        active_playlist_id: 'pl-closed',
        duty_venue: { venue_name: 'Farmacia San Marco', address: 'Piazza Duomo 4' },
        upcoming_shifts: [{ duty_date: '2026-12-25', venue_name: 'Farmacia San Marco', open_hours: '24h' }],
      },
    });
    await box.triggerPoll();
    expect(box.outEl.innerHTML).toContain('hr-badge closed');
    expect(box.outEl.textContent).toContain('CHIUSO');
    expect(box.outEl.textContent).toContain('Farmacia San Marco');
    expect(box.outEl.textContent).not.toContain('NON DISPONIBILE');
  });
});
