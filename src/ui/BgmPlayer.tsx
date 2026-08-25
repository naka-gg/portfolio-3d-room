import { useRef, useState } from "react";
import "./bgmPlayer.css";

// public/audio/bgm.mp3 にBGMファイルを置いてください
const BGM_SRC = "/audio/にゃるぱかBGM工房-ティータイム.mp3";

/** 画面右下のボタンでON/OFFするBGMプレイヤー(ブラウザの自動再生制限のため、ユーザー操作起点で再生) */
export function BgmPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.volume = 0.5;
      audio.play().catch(() => {
        /* 自動再生制限で失敗した場合はボタン操作なので基本発生しない */
      });
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <>
      <audio ref={audioRef} src={BGM_SRC} loop preload="auto" />
      <button
        className={`bgm-toggle ${isPlaying ? "is-active" : ""}`}
        onClick={toggle}
        aria-label={isPlaying ? "BGMを止める" : "BGMを再生"}
      >
        {isPlaying ? "🔊" : "🔇"}
      </button>
    </>
  );
}