import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { WhySignageClient } from '../src/index';
import {
  DEFAULT_STREAM_URL,
  parseIcyTitle,
  resolveAudioSource,
} from '../../../plugins/radio-granellik/src/source-provider';
import {
  computeDeterministicSmartFeedPosition,
  parseSmartFeedResponse,
} from '../../../plugins/radio-granellik/src/smart-feed-client';
import { NowPlayingController } from '../../../plugins/radio-granellik/src/now-playing-widget';

const repoRoot = path.resolve(__dirname, '..', '..', '..');

describe('In-Store Radio SDK bridge, schemas, and radio-granellik plugin', () => {
  it('delivers inbound audio.track_changed via __wsBridgeEmit and postMessage', async () => {
    const listeners = new Set<(event: MessageEvent) => void>();
    const posted: string[] = [];
    const parent = {};
    const win: Record<string, unknown> = {
      parent, location: { origin: 'https://player.example.test' },
      addEventListener: (type: string, cb: (event: MessageEvent) => void) => {
        if (type === 'message') listeners.add(cb);
      },
      WhySignageBridge: {
        postMessage: (raw: string) => {
          posted.push(raw);
          const msg = JSON.parse(raw) as { requestId?: string; action?: string };
          const resolveFn = win.__wsBridgeResolve as ((id: string, err: unknown, res: unknown) => void) | undefined;
          if (msg.requestId && resolveFn && msg.action === 'audio.getNowPlaying') {
            queueMicrotask(() =>
              resolveFn(msg.requestId!, null, {
                title: 'Blue in Green',
                artist: 'Miles Davis',
                channel_id: 'main-free',
                mode: 'icy_live',
              })
            );
          }
        },
      },
    };
    const prevWindow = (globalThis as Record<string, unknown>).window;
    (globalThis as Record<string, unknown>).window = win;

    try {
      const client = new WhySignageClient();
      const initial = await client.audio.getNowPlaying();
      expect(initial?.title).toBe('Blue in Green');

      const seen: Array<{ title: string; artist: string }> = [];
      const unsub = client.audio.onTrackChanged((track) => {
        seen.push({ title: track.title, artist: track.artist });
      });
      // Initial replay of cached track + native emit + postMessage emit
      (win.__wsBridgeEmit as (name: string, payload: Record<string, unknown>) => void)(
        'audio.track_changed',
        { title: 'So What', artist: 'Miles Davis', mode: 'icy_live' }
      );
      for (const cb of listeners) {
        cb({
          source: parent, origin: 'https://player.example.test',
          data: {
            type: 'event',
            action: 'audio.track_changed',
            payload: { title: 'Midnight Espresso', artist: 'Granellik Studio', mode: 'track_by_track' },
          },
        } as MessageEvent);
      }

      expect(seen.map((s) => s.title)).toEqual(['Blue in Green', 'So What', 'Midnight Espresso']);
      unsub();

      (win.__wsBridgeEmit as (name: string, payload: Record<string, unknown>) => void)(
        'audio.track_changed',
        { title: 'Ignored After Unsub', artist: 'None' }
      );
      expect(seen).toHaveLength(3);
      expect(posted.length).toBeGreaterThanOrEqual(1);
    } finally {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  });

  it('validates radio-granellik plugin.json and extended manifest.schema.json with audio_layer & device_mode', () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(ajv);

    const pluginSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/plugin.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const pluginJson = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'plugins/radio-granellik/plugin.json'), 'utf8')
    ) as Record<string, unknown>;
    const validatePlugin = ajv.compile(pluginSchema);
    expect(validatePlugin(pluginJson)).toBe(true);
    expect(validatePlugin.errors).toBeNull();

    const manifestSchema = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'schemas/manifest.schema.json'), 'utf8')
    ) as Record<string, unknown>;
    const validateManifest = ajv.compile(manifestSchema);
    const sample = {
      version: 1,
      manifest_id: 'man-radio-1',
      workspace_id: 'ws-1',
      device_id: 'dev-audio-1',
      issued_at_utc: '2026-12-07T10:00:00Z',
      device_mode: 'audio_only',
      template: { id: 'tpl-1', name: 'Default', width: 1920, height: 1080, zones: [] },
      playlists: [],
      assets: [],
      audio_layer: {
        enabled: true,
        master_volume: 75,
        target_lufs: -16.0,
        video_zone_ducking: { enabled: true, duck_level_percent: 15, fade_ms: 800 },
        dayparting_schedules: [
          {
            id: 'sched_morning',
            days_of_week: [1, 2, 3, 4, 5, 6],
            start_time: '08:00',
            end_time: '13:00',
            volume_percent: 65,
            source: {
              type: 'plugin_stream',
              plugin_id: 'com.whysignage.radio-granellik',
              channel_id: 'main-free',
              stream_url: DEFAULT_STREAM_URL,
              mode: 'icy_live',
            },
          },
        ],
        jingle_rules: [
          {
            id: 'jingle_1',
            asset_id: 'ast_1',
            sha256: 'a'.repeat(64),
            url: '/api/v1/device/blobs/' + 'a'.repeat(64),
            duration_ms: 14500,
            trigger: { type: 'interval', every_minutes: 20, active_window: ['09:00', '20:00'] },
            transition: {
              strategy: 'icy_boundary_timeshift',
              max_wait_timeout_sec: 240,
              fallback_strategy: 'ducking',
              fade_out_ms: 1200,
              fade_in_ms: 1200,
              duck_level_percent: 18,
            },
          },
        ],
        offline_fallback: {
          trigger_after_offline_sec: 8,
          recovery_stable_sec: 10,
          shuffle: true,
          tracks: [
            {
              asset_id: 'fb_1',
              sha256: 'b'.repeat(64),
              url: '/api/v1/device/blobs/' + 'b'.repeat(64),
              duration_ms: 184000,
            },
          ],
        },
      },
    };
    expect(validateManifest(sample)).toBe(true);
    expect(validateManifest.errors).toBeNull();
  });

  it('exercises radio-granellik source-provider, smart-feed-client, and now-playing-widget without duplicate streams', async () => {
    expect(parseIcyTitle('Artist Name - Track Title')).toEqual({
      artist: 'Artist Name',
      title: 'Track Title',
    });
    const src = await resolveAudioSource({ stream_url: 'https://custom.example/live' }, undefined);
    expect(src.stream_url).toBe('https://custom.example/live');

    const feed = parseSmartFeedResponse({
      channel_id: 'lounge-bar',
      generated_at_utc: '2026-12-07T10:00:00Z',
      sync_epoch_utc: '2026-12-07T00:00:00Z',
      tracks: [
        {
          track_id: 'rg_1',
          title: 'Track A',
          artist: 'Studio',
          url: 'https://cdn.radiogranellik.it/a.m4a',
          sha256: 'c'.repeat(64),
          duration_ms: 10000,
          cue_in_ms: 500,
          cue_out_ms: 9500,
        },
      ],
    });
    const pos = computeDeterministicSmartFeedPosition(feed, Date.parse('2026-12-07T00:00:00Z') + 8000, 2000);
    expect(pos.seekOffsetMs).toBe(8500);
    expect(pos.shouldCrossfade).toBe(true);

    const widgetHtml = fs.readFileSync(
      path.join(repoRoot, 'plugins/radio-granellik/widget/index.html'),
      'utf8'
    );
    expect(widgetHtml).not.toContain('new Audio(');
    expect(widgetHtml).not.toContain('<audio');

    const np = new NowPlayingController();
    np.applyTrackPayload({ raw_icy_title: 'Miles Davis - So What', channel_id: 'main-free' });
    expect(np.getState().title).toBe('So What');
    expect(np.getState().artist).toBe('Miles Davis');
  });
});
