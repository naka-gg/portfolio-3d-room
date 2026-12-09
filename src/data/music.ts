export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  /** 音源のURL（audioUrl() で組み立てる） */
  src: string;
}

/**
 * 音源の置き場所。
 * 音源は再配布NGのためGitHubには置かず、本番ではVercel Blobから配信する。
 * - 本番: Vercelの環境変数 VITE_AUDIO_BASE_URL に Blob の audio フォルダのURLを設定
 *   (例: https://xxxx.public.blob.vercel-storage.com/audio)
 * - 開発: 未設定なら public/audio/ (gitignore済み) の手元のファイルを使う
 */
const AUDIO_BASE_URL = (import.meta.env.VITE_AUDIO_BASE_URL ?? "/audio").replace(/\/+$/, "");

const audioUrl = (fileName: string) => `${AUDIO_BASE_URL}/${fileName}`;

/**
 * 音楽プレイヤーで再生する曲の一覧。
 * 音源ファイルを Vercel Blob の audio フォルダ(開発時は public/audio/)に置き、この配列に1件追加するだけで
 * プレイリストに反映されます(MusicPlayerPanel.tsxの改修は不要)。
 */
export const MUSIC_TRACKS: MusicTrack[] = [
  // 今後追加する場合はここに続けてください
  // { id: "xxx", title: "曲名", artist: "アーティスト名", src: audioUrl("xxx.mp3") },
  {
    id: "aquarium",
    title: "Aquarium",
    artist: "もえるごみ",
    src: audioUrl("aquarium.mp3"),
  },
  {
    id: "sept",
    title: "Sept.",
    artist: "もえるごみ",
    src: audioUrl("sept.mp3"),
  },
  {
    id: "swim offVocal",
    title: "swim offVocal",
    artist: "もえるごみ",
    src: audioUrl("swim-offvocal.mp3"),
  },
];