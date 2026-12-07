export interface ProChannelDescriptor {
  id: string;
  name: string;
  description?: string;
  stream_url?: string;
  smart_feed_url?: string;
}

export interface RadioGranellikConfig {
  channel_id?: string;
  stream_url?: string;
  config_endpoint?: string;
  api_token?: string;
  license_key?: string;
  smart_feed_url?: string;
  qr_url?: string;
  qr_label?: string;
}

export interface ResolvedAudioSource {
  plugin_id: string;
  provider_name: string;
  channel_id: string;
  channel_name: string;
  stream_url: string;
  smart_feed_url?: string;
  mode: 'icy_live' | 'track_by_track';
  is_pro: boolean;
  available_channels: ProChannelDescriptor[];
}

export const DEFAULT_PROVIDER_NAME = 'Radio Granellìk';
export const DEFAULT_CHANNEL_ID = 'main-free';
export const DEFAULT_STREAM_URL = 'https://stream.radiogranellik.it/live';
export const DEFAULT_CONFIG_ENDPOINT = 'https://radiogranellik.it/api/whysignage-channels.json';

export const DEFAULT_PRO_CHANNELS: ProChannelDescriptor[] = [
  { id: 'retail-pop', name: 'Retail Pop', description: 'Upbeat curated retail pop without speaker interruptions' },
  { id: 'chill-spa', name: 'Chill & Spa', description: 'Relaxing ambient and wellness soundscapes' },
  { id: 'lounge-bar', name: 'Lounge Bar', description: 'Warm downtempo and lounge sets for hospitality' },
  { id: 'gym-energy', name: 'Gym Energy', description: 'High-tempo workout and fitness tracks' },
  { id: 'restaurant-acoustic', name: 'Restaurant Acoustic', description: 'Acoustic jazz, bossa and dinner background' },
];

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export function parseIcyTitle(raw: string): { artist: string; title: string } {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return { artist: '', title: '' };
  }
  const sepIdx = cleaned.indexOf(' - ');
  if (sepIdx > 0 && sepIdx + 3 < cleaned.length) {
    return {
      artist: cleaned.slice(0, sepIdx).trim(),
      title: cleaned.slice(sepIdx + 3).trim(),
    };
  }
  return { artist: DEFAULT_PROVIDER_NAME, title: cleaned };
}

interface RemoteChannelsPayload {
  default_stream_url?: string;
  free_stream_url?: string;
  channels?: ProChannelDescriptor[];
}

export async function resolveAudioSource(
  config: RadioGranellikConfig = {},
  fetcher: FetchLike | undefined = typeof fetch !== 'undefined' ? fetch : undefined
): Promise<ResolvedAudioSource> {
  const channelId = (config.channel_id || DEFAULT_CHANNEL_ID).trim() || DEFAULT_CHANNEL_ID;
  const authToken = (config.api_token || config.license_key || '').trim();
  const manualStream = (config.stream_url || '').trim();
  const manualSmartFeed = (config.smart_feed_url || '').trim();
  const endpoint = (config.config_endpoint || DEFAULT_CONFIG_ENDPOINT).trim();

  let remotePayload: RemoteChannelsPayload | null = null;
  if (fetcher && endpoint) {
    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetcher(endpoint, { method: 'GET', headers });
      if (res.ok) {
        remotePayload = (await res.json()) as RemoteChannelsPayload;
      }
    } catch {
      // Offline-first fallback to manual override or manifest default URL.
    }
  }

  const remoteChannels = Array.isArray(remotePayload?.channels) ? remotePayload.channels : [];
  const baseChannel: ProChannelDescriptor = {
    id: DEFAULT_CHANNEL_ID,
    name: 'Radio Granellìk (Canale Negozi Free)',
    stream_url: manualStream || remotePayload?.free_stream_url || remotePayload?.default_stream_url || DEFAULT_STREAM_URL,
  };

  const mergedPro = DEFAULT_PRO_CHANNELS.map((preset) => {
    const match = remoteChannels.find((c) => c.id === preset.id);
    return match ? { ...preset, ...match } : preset;
  });
  for (const extra of remoteChannels) {
    if (extra.id !== DEFAULT_CHANNEL_ID && !mergedPro.some((c) => c.id === extra.id)) {
      mergedPro.push(extra);
    }
  }

  const availableChannels = authToken ? [baseChannel, ...mergedPro] : [baseChannel];
  const selected = availableChannels.find((c) => c.id === channelId) || baseChannel;

  const resolvedStreamUrl =
    manualStream ||
    selected.stream_url ||
    remotePayload?.default_stream_url ||
    DEFAULT_STREAM_URL;

  const resolvedSmartFeedUrl = manualSmartFeed || selected.smart_feed_url || undefined;
  const isPro = Boolean(authToken && selected.id !== DEFAULT_CHANNEL_ID);

  return {
    plugin_id: 'com.whysignage.radio-granellik',
    provider_name: DEFAULT_PROVIDER_NAME,
    channel_id: selected.id,
    channel_name: selected.name,
    stream_url: resolvedStreamUrl,
    smart_feed_url: resolvedSmartFeedUrl,
    mode: isPro && resolvedSmartFeedUrl ? 'track_by_track' : 'icy_live',
    is_pro: isPro,
    available_channels: availableChannels,
  };
}

export async function checkStreamHealth(
  streamUrl: string,
  fetcher: FetchLike | undefined = typeof fetch !== 'undefined' ? fetch : undefined
): Promise<{ ok: boolean; status?: number; contentType?: string }> {
  const clean = streamUrl.trim();
  if (!clean || !fetcher) {
    return { ok: false };
  }
  try {
    const res = await fetcher(clean, { method: 'HEAD' });
    return {
      ok: res.ok,
      status: res.status,
      contentType: res.headers?.get('content-type') || undefined,
    };
  } catch {
    return { ok: false };
  }
}
