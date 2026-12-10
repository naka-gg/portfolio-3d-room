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
    // Web Audio(下記)に通すには、別ドメイン(Vercel Blob)の音源をCORSで読み込む必要がある
    audioEl.crossOrigin = "anonymous";
    audioEl.preload = "auto";
  }
  return audioEl;
}

/* ============ 音量(iOS対策) ============
 * iOSのSafari(iOSは他のブラウザも中身は同じ)では HTMLAudioElement.volume を変えても音量が変わらない。
 * そのため volume が効かない端末だけ、Web Audio の GainNode を通して音量を変える。
 * PC・Androidは従来どおり audio.volume を使う。
 */
const volumeIsReadOnly = (() => {
  if (typeof Audio === "undefined") return false;
  // 最近のiOSは volume に代入した値を読み返せてしまう(実際の音量は変わらない)ため、
  // 読み返しの判定だけでは見分けられない。iPhone・iPad(iPadOSはMacを名乗る)は端末名で判定する
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (isIOS) return true;
  const probe = new Audio();
  probe.volume = 0.5;
  return probe.volume !== 0.5;
})();

let audioCtx: AudioContext | null = null;
let gainNode: GainNode | null = null;

/** GainNode を用意する。AudioContext はユーザー操作の中で作る必要があるため play() から呼ぶ */
function ensureGain(volume: number) {
  if (!volumeIsReadOnly) return;
  if (!audioCtx) {
    // Web Audio を通すとiOSでマナーモード時に無音になるため、通常の音楽再生と同じ扱いにする(iOS 17以降)
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";

    audioCtx = new AudioContext();
    gainNode = audioCtx.createGain();
    gainNode.gain.value = volume;
    audioCtx.createMediaElementSource(getAudio()).connect(gainNode).connect(audioCtx.destination);
  }
  // 画面ロック等で止まった AudioContext を再開する
  if (audioCtx.state !== "running") audioCtx.resume().catch(() => {});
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
    ensureGain(get().volume);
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
    if (shouldPlay) {
      ensureGain(get().volume);
      audio.play().catch(() => {});
    }
  },

  seek: (time) => {
    const audio = getAudio();
    audio.currentTime = time;
    set({ currentTime: time });
  },

  setVolume: (v) => {
    if (gainNode) gainNode.gain.value = v;
    else getAudio().volume = v;
    set({ volume: v });
  },
}));