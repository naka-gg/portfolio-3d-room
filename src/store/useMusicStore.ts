import { create } from "zustand";
import { MUSIC_TRACKS, type MusicTrack } from "../data/music";

/**
 * 単一のHTMLAudioElementをモジュールスコープで保持し、
 * HUDのミニ再生ボタン(BgmPlayer)と音楽プレイヤーパネル(MusicPlayerPanel)の
 * 両方から同じ再生状態を参照・操作できるようにする。
 */
let audioEl: HTMLAudioElement | null = null;
let listenersBound = false;

function getAudio(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = "auto";
  }
  return audioEl;
}

interface MusicState {
  tracks: MusicTrack[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;

  /** Audio要素の初期化・イベント購読(複数箇所から呼ばれても一度だけ実行される) */
  init: () => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  /** autoplay省略時は現在の再生状態を維持したまま選局する */
  selectTrack: (index: number, autoplay?: boolean) => void;
  seek: (time: number) => void;
  setVolume: (v: number) => void;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  tracks: MUSIC_TRACKS,
  currentIndex: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.5,

  init: () => {
    const audio = getAudio();
    if (!audio.src) {
      const track = get().tracks[get().currentIndex];
      if (track) audio.src = track.src;
      audio.volume = get().volume;
    }
    if (listenersBound) return;
    listenersBound = true;
    audio.addEventListener("timeupdate", () => set({ currentTime: audio.currentTime }));
    audio.addEventListener("loadedmetadata", () => set({ duration: audio.duration || 0 }));
    audio.addEventListener("play", () => set({ isPlaying: true }));
    audio.addEventListener("pause", () => set({ isPlaying: false }));
    audio.addEventListener("ended", () => get().next());
  },

  play: () => {
    getAudio()
      .play()
      .catch(() => {
        // ユーザー操作(クリック)起点のため基本的に自動再生制限には引っかからない
      });
  },
  pause: () => getAudio().pause(),
  toggle: () => (get().isPlaying ? get().pause() : get().play()),

  next: () => {
    const { tracks, currentIndex } = get();
    if (tracks.length === 0) return;
    get().selectTrack((currentIndex + 1) % tracks.length, true);
  },
  prev: () => {
    const { tracks, currentIndex } = get();
    if (tracks.length === 0) return;
    get().selectTrack((currentIndex - 1 + tracks.length) % tracks.length, true);
  },

  selectTrack: (index, autoplay) => {
    const { tracks, isPlaying } = get();
    const track = tracks[index];
    if (!track) return;
    const audio = getAudio();
    const shouldPlay = autoplay ?? isPlaying;
    audio.src = track.src;
    audio.currentTime = 0;
    set({ currentIndex: index, currentTime: 0, duration: 0 });
    if (shouldPlay) audio.play().catch(() => {});
  },

  seek: (time) => {
    const audio = getAudio();
    audio.currentTime = time;
    set({ currentTime: time });
  },

  setVolume: (v) => {
    getAudio().volume = v;
    set({ volume: v });
  },
}));