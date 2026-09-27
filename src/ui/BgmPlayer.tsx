import { useEffect } from "react";
import { useMusicStore } from "../store/useMusicStore";

/** 画面右下のボタンでBGMのON/OFFを切り替える(実体はuseMusicStoreが一元管理する単一のAudio) */
export function BgmPlayer() {
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const init = useMusicStore((s) => s.init);
  const toggle = useMusicStore((s) => s.toggle);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <button
      className="hud__icon-btn"
      onClick={toggle}
      aria-label={isPlaying ? "BGMを止める" : "BGMを再生"}
    >
      {isPlaying ? "🔊" + "\uFE0E" : "🔇" + "\uFE0E"}
    </button>
  );
}