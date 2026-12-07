import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STREAM_URL,
  parseIcyTitle,
  resolveAudioSource,
} from '../src/source-provider';
import {
  computeDeterministicSmartFeedPosition,
  parseSmartFeedResponse,
} from '../src/smart-feed-client';
import { NowPlayingController } from '../src/now-playing-widget';

describe('plugins/radio-granellik', () => {
  it('parses ICY Artist - Title metadata', () => {
    expect(parseIcyTitle('Daft Punk - Instant Crush')).toEqual({
      artist: 'Daft Punk',
      title: 'Instant Crush',
    });
    expect(parseIcyTitle('Radio Granellik Jingle')).toEqual({
      artist: 'Radio Granellìk',
      title: 'Radio Granellik Jingle',
    });
  });

  it('resolves Free vs Pro audio source with manual override priority', async () => {
    const freeRes = await resolveAudioSource({}, undefined);
    expect(freeRes.channel_id).toBe('main-free');
    expect(freeRes.stream_url).toBe(DEFAULT_STREAM_URL);
    expect(freeRes.mode).toBe('icy_live');
    expect(freeRes.is_pro).toBe(false);

    const proRes = await resolveAudioSource(
      {
        channel_id: 'lounge-bar',
        api_token: 'tok-pro-123',
        config_endpoint: 'https://radiogranellik.it/api/whysignage-channels.json',
      },
      async () =>
        new Response(
          JSON.stringify({
            channels: [
              {
                id: 'lounge-bar',
                name: 'Lounge Bar',
                stream_url: 'https://stream.radiogranellik.it/lounge',
                smart_feed_url: 'https://cdn.radiogranellik.it/feeds/lounge-bar.json',
              },
            ],
          }),
          { status: 200 }
        )
    );
    expect(proRes.is_pro).toBe(true);
    expect(proRes.mode).toBe('track_by_track');
    expect(proRes.smart_feed_url).toBe('https://cdn.radiogranellik.it/feeds/lounge-bar.json');
  });

  it('validates Smart Feed Track-by-Track JSON and computes deterministic NTP position', () => {
    const feed = parseSmartFeedResponse({
      channel_id: 'lounge-bar',
      generated_at_utc: '2026-12-07T10:00:00Z',
      sync_epoch_utc: '2026-12-07T00:00:00Z',
      tracks: [
        {
          track_id: 'rg_1',
          title: 'Track One',
          artist: 'Studio A',
          url: 'https://cdn.radiogranellik.it/1.m4a',
          sha256: 'a'.repeat(64),
          duration_ms: 10000,
          cue_in_ms: 1000,
          cue_out_ms: 9000, // effective 8000ms
        },
        {
          track_id: 'rg_2',
          title: 'Track Two',
          artist: 'Studio B',
          url: 'https://cdn.radiogranellik.it/2.m4a',
          sha256: 'b'.repeat(64),
          duration_ms: 12000,
          cue_in_ms: 0,
          cue_out_ms: 10000, // effective 10000ms
        },
      ],
    });

    const epoch = Date.parse('2026-12-07T00:00:00Z');
    const pos = computeDeterministicSmartFeedPosition(feed, epoch + 10500, 2500);
    expect(pos.trackIndex).toBe(1);
    expect(pos.seekOffsetMs).toBe(2500);
    expect(pos.cueOutRemainingMs).toBe(7500);
    expect(pos.shouldCrossfade).toBe(false);
  });

  it('updates NowPlayingController via SDK bridge without extra network calls', () => {
    const ctrl = new NowPlayingController();
    let latest = ctrl.getState();
    let listener: ((payload: Record<string, unknown>) => void) | null = null;
    const unsub = ctrl.connect(
      {
        events: {
          on: (_name, cb) => {
            listener = cb;
            return () => {
              listener = null;
            };
          },
        },
      },
      (next) => {
        latest = next;
      }
    );
    listener?.({ raw_icy_title: 'Miles Davis - So What', channel_id: 'lounge-bar', mode: 'icy_live' });
    expect(latest.artist).toBe('Miles Davis');
    expect(latest.title).toBe('So What');
    unsub();
  });
});
