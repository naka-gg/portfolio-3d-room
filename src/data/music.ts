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
  {
    id: "tea-time",
    title: "ティータイム",
    artist: "にゃるぱかBGM工房",
    src: "/audio/にゃるぱかBGM工房-ティータイム.mp3",
  },
  // 今後追加する場合はここに続けてください
  // { id: "xxx", title: "曲名", artist: "アーティスト名", src: "/audio/xxx.mp3" },
];