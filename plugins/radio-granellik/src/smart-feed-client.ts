import type { FetchLike } from './source-provider';

export interface SmartFeedTrack {
  track_id: string;
  title: string;
  artist: string;
  url: string;
  sha256: string;
  duration_ms: number;
  cue_in_ms: number;
  cue_out_ms: number;
  loudness_lufs?: number;
}

export interface SmartFeedResponse {
  channel_id: string;
  generated_at_utc: string;
  sync_epoch_utc: string;
  tracks: SmartFeedTrack[];
}

export interface SmartFeedPlaybackPosition {
  trackIndex: number;
  track: SmartFeedTrack;
  seekOffsetMs: number;
  cueOutRemainingMs: number;
  nextTrackIndex: number;
  shouldCrossfade: boolean;
  cycleDurationMs: number;
}

const SHA256_RE = /^[a-f0-9]{64}$/i;

export function effectiveTrackDurationMs(track: SmartFeedTrack): number {
  const cueIn = Math.max(0, track.cue_in_ms || 0);
  const cueOut = track.cue_out_ms > cueIn ? track.cue_out_ms : track.duration_ms;
  return Math.max(1, cueOut - cueIn);
}

export function parseSmartFeedResponse(raw: unknown): SmartFeedResponse {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Smart Feed payload must be a JSON object');
  }
  const obj = raw as Record<string, unknown>;
  const channelId = typeof obj.channel_id === 'string' ? obj.channel_id.trim() : '';
  const generatedAtUtc = typeof obj.generated_at_utc === 'string' ? obj.generated_at_utc.trim() : '';
  const syncEpochUtc = typeof obj.sync_epoch_utc === 'string' ? obj.sync_epoch_utc.trim() : '';
  if (!channelId || !syncEpochUtc || !Array.isArray(obj.tracks) || obj.tracks.length === 0) {
    throw new Error('Smart Feed requires channel_id, sync_epoch_utc, and non-empty tracks');
  }
  if (Number.isNaN(Date.parse(syncEpochUtc))) {
    throw new Error('Smart Feed sync_epoch_utc must be a valid ISO timestamp');
  }

  const tracks: SmartFeedTrack[] = obj.tracks.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Smart Feed track[${idx}] must be an object`);
    }
    const t = item as Record<string, unknown>;
    const trackId = typeof t.track_id === 'string' ? t.track_id.trim() : '';
    const title = typeof t.title === 'string' ? t.title.trim() : '';
    const artist = typeof t.artist === 'string' ? t.artist.trim() : '';
    const url = typeof t.url === 'string' ? t.url.trim() : '';
    const sha256 = typeof t.sha256 === 'string' ? t.sha256.trim().toLowerCase() : '';
    const durationMs = typeof t.duration_ms === 'number' ? Math.trunc(t.duration_ms) : 0;
    const cueInMs = typeof t.cue_in_ms === 'number' ? Math.trunc(t.cue_in_ms) : 0;
    const cueOutMs = typeof t.cue_out_ms === 'number' ? Math.trunc(t.cue_out_ms) : durationMs;

    if (!trackId || !url || !SHA256_RE.test(sha256) || durationMs <= 0) {
      throw new Error(`Smart Feed track[${idx}] missing valid track_id, url, sha256, or duration_ms`);
    }
    if (cueInMs < 0 || cueOutMs <= cueInMs || cueOutMs > durationMs) {
      throw new Error(`Smart Feed track[${idx}] invalid cue_in_ms/cue_out_ms bounds`);
    }
    return {
      track_id: trackId,
      title: title || trackId,
      artist,
      url,
      sha256,
      duration_ms: durationMs,
      cue_in_ms: cueInMs,
      cue_out_ms: cueOutMs,
      loudness_lufs: typeof t.loudness_lufs === 'number' ? t.loudness_lufs : undefined,
    };
  });

  return {
    channel_id: channelId,
    generated_at_utc: generatedAtUtc || new Date().toISOString(),
    sync_epoch_utc: syncEpochUtc,
    tracks,
  };
}

export async function fetchSmartFeed(
  feedUrl: string,
  apiToken?: string,
  fetcher: FetchLike | undefined = typeof fetch !== 'undefined' ? fetch : undefined
): Promise<SmartFeedResponse> {
  if (!fetcher) {
    throw new Error('fetch implementation is not available');
  }
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (apiToken?.trim()) {
    headers.Authorization = `Bearer ${apiToken.trim()}`;
  }
  const res = await fetcher(feedUrl.trim(), { method: 'GET', headers });
  if (!res.ok) {
    throw new Error(`Smart Feed HTTP ${res.status}`);
  }
  const data = (await res.json()) as unknown;
  return parseSmartFeedResponse(data);
}

export function computeDeterministicSmartFeedPosition(
  feed: SmartFeedResponse,
  nowUtcMs: number,
  crossfadeWindowMs = 2500
): SmartFeedPlaybackPosition {
  const epochMs = Date.parse(feed.sync_epoch_utc);
  if (Number.isNaN(epochMs)) {
    throw new Error('Invalid sync_epoch_utc');
  }
  const durations = feed.tracks.map(effectiveTrackDurationMs);
  const totalDuration = durations.reduce((acc, d) => acc + d, 0);
  const delta = Math.trunc(nowUtcMs) - epochMs;
  const cyclePos = ((delta % totalDuration) + totalDuration) % totalDuration;

  let elapsed = 0;
  for (let i = 0; i < feed.tracks.length; i++) {
    const dur = durations[i];
    const end = elapsed + dur;
    if (cyclePos < end) {
      const track = feed.tracks[i];
      const relOffset = cyclePos - elapsed;
      const cueOutRemainingMs = dur - relOffset;
      return {
        trackIndex: i,
        track,
        seekOffsetMs: track.cue_in_ms + relOffset,
        cueOutRemainingMs,
        nextTrackIndex: (i + 1) % feed.tracks.length,
        shouldCrossfade: crossfadeWindowMs > 0 && cueOutRemainingMs <= crossfadeWindowMs,
        cycleDurationMs: totalDuration,
      };
    }
    elapsed = end;
  }

  const first = feed.tracks[0];
  return {
    trackIndex: 0,
    track: first,
    seekOffsetMs: first.cue_in_ms,
    cueOutRemainingMs: durations[0],
    nextTrackIndex: feed.tracks.length > 1 ? 1 : 0,
    shouldCrossfade: false,
    cycleDurationMs: totalDuration,
  };
}
