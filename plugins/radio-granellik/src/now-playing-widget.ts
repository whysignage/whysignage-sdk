import type { AudioTrackChangedPayload } from '../../../packages/sdk-js/src/types';
import { parseIcyTitle } from './source-provider';

export interface NowPlayingState {
  title: string;
  artist: string;
  channelName: string;
  mode: string;
  isJingle: boolean;
  qrUrl: string;
  qrLabel: string;
}

export interface NowPlayingSDKLike {
  events?: {
    on?(name: string, handler: (payload: Record<string, unknown>) => void): () => void;
  };
  audio?: {
    onTrackChanged?(handler: (track: AudioTrackChangedPayload) => void): () => void;
  };
}

export class NowPlayingController {
  private state: NowPlayingState;
  private unsubscribes: Array<() => void> = [];

  constructor(initial: Partial<NowPlayingState> = {}) {
    this.state = {
      title: initial.title || 'Radio Granellìk Live',
      artist: initial.artist || 'In-Store Radio',
      channelName: initial.channelName || 'Radio Granellìk',
      mode: initial.mode || 'icy_live',
      isJingle: Boolean(initial.isJingle),
      qrUrl: initial.qrUrl || '',
      qrLabel: initial.qrLabel || '',
    };
  }

  getState(): NowPlayingState {
    return { ...this.state };
  }

  applyTrackPayload(payload: Partial<AudioTrackChangedPayload> & Record<string, unknown>): NowPlayingState {
    const rawIcy = typeof payload.raw_icy_title === 'string' ? payload.raw_icy_title : '';
    let title = typeof payload.title === 'string' ? payload.title.trim() : '';
    let artist = typeof payload.artist === 'string' ? payload.artist.trim() : '';
    if ((!title || !artist) && rawIcy) {
      const parsed = parseIcyTitle(rawIcy);
      if (!title) title = parsed.title;
      if (!artist) artist = parsed.artist;
    }

    this.state = {
      ...this.state,
      title: title || this.state.title,
      artist: artist || (payload.is_jingle ? 'In-Store Spot' : this.state.artist),
      channelName:
        (typeof payload.provider_name === 'string' && payload.provider_name.trim()) ||
        (typeof payload.channel_id === 'string' && payload.channel_id.trim()) ||
        this.state.channelName,
      mode: typeof payload.mode === 'string' && payload.mode ? payload.mode : this.state.mode,
      isJingle: Boolean(payload.is_jingle),
    };
    return this.getState();
  }

  connect(sdk: NowPlayingSDKLike, onUpdate: (next: NowPlayingState) => void): () => void {
    this.disconnect();
    if (sdk.audio?.onTrackChanged) {
      this.unsubscribes.push(
        sdk.audio.onTrackChanged((track) => {
          onUpdate(this.applyTrackPayload(track as unknown as Record<string, unknown>));
        })
      );
    } else if (sdk.events?.on) {
      this.unsubscribes.push(
        sdk.events.on('audio.track_changed', (payload) => {
          onUpdate(this.applyTrackPayload(payload));
        })
      );
    }
    return () => this.disconnect();
  }

  disconnect(): void {
    for (const unsub of this.unsubscribes) {
      unsub();
    }
    this.unsubscribes = [];
  }
}
