export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  /** public/audio/ 以下のパス */
  src: string;
}

/**
 * 音楽プレイヤーで再生する曲の一覧。
 * public/audio/ に音源ファイルを追加し、この配列に1件追加するだけで
 * プレイリストに反映されます(MusicPlayerPanel.tsxの改修は不要)。
 */
export const MUSIC_TRACKS: MusicTrack[] = [
  // 今後追加する場合はここに続けてください
  // { id: "xxx", title: "曲名", artist: "アーティスト名", src: "/audio/xxx.mp3" },
  {
    id: "aquarium",
    title: "Aquarium",
    artist: "もえるごみ",
    src: "/audio/Aquarium.mp3",
  },
  {
    id: "sept",
    title: "Sept.",
    artist: "もえるごみ",
    src: "/audio/Sept..mp3",
  },
  {
    id: "swim offVocal",
    title: "swim offVocal",
    artist: "もえるごみ",
    src: "/audio/swim offVocal.mp3",
  },
];