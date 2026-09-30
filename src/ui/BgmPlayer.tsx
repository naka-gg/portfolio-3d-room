import { useEffect } from "react";
import { useMusicStore } from "../store/useMusicStore";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVolumeHigh, faVolumeXmark } from "@fortawesome/free-solid-svg-icons";

/** 画面右下のボタンでBGMのON/OFFを切り替える(実体はuseMusicStoreが一元管理する単一のAudio) */
export function BgmPlayer() {
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const init = useMusicStore((s) => s.init);
  const toggle = useMusicStore((s) => s.toggle);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <button className="hud__icon-btn" onClick={toggle} aria-label={isPlaying ? "BGMを止める" : "BGMを再生"}>
      <FontAwesomeIcon icon={isPlaying ? faVolumeHigh : faVolumeXmark} fixedWidth />
    </button>
  );
}