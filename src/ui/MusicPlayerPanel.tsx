import { useEffect } from "react";
import { useMusicStore } from "../store/useMusicStore";
import "./musicPlayerPanel.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBackwardStep, faForwardStep, faPlay, faPause,
  faVolumeLow, faVolumeHigh, faMusic,
} from "@fortawesome/free-solid-svg-icons";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Apple Music風・モノクロデザインの音楽プレイヤーUI(自前実装) */
export function MusicPlayerPanel() {
  const tracks = useMusicStore((s) => s.tracks);
  const currentIndex = useMusicStore((s) => s.currentIndex);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const currentTime = useMusicStore((s) => s.currentTime);
  const duration = useMusicStore((s) => s.duration);
  const volume = useMusicStore((s) => s.volume);
  const init = useMusicStore((s) => s.init);
  const toggle = useMusicStore((s) => s.toggle);
  const next = useMusicStore((s) => s.next);
  const prev = useMusicStore((s) => s.prev);
  const selectTrack = useMusicStore((s) => s.selectTrack);
  const seek = useMusicStore((s) => s.seek);
  const setVolume = useMusicStore((s) => s.setVolume);

  useEffect(() => {
    init();
  }, [init]);

  const track = tracks[currentIndex];

  return (
    <div className="music-panel">
      <div className="music-panel__meta">
        <p className="music-panel__title">{track?.title ?? "No track"}</p>
        <p className="music-panel__artist">{track?.artist ?? ""}</p>
      </div>

      <div className="music-panel__progress">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(e) => seek(Number(e.target.value))}
        />
        <div className="music-panel__time">
          <span>{formatTime(currentTime)}</span>
          <span>-{formatTime(Math.max(duration - currentTime, 0))}</span>
        </div>
      </div>

      <div className="music-panel__transport">
        <button onClick={prev} aria-label="前の曲"><FontAwesomeIcon icon={faBackwardStep} /></button>
        <button className="music-panel__play" onClick={toggle} aria-label={isPlaying ? "一時停止" : "再生"}>
          <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} fixedWidth />
        </button>
        <button onClick={next} aria-label="次の曲"><FontAwesomeIcon icon={faForwardStep} /></button>
      </div>

      <div className="music-panel__volume">
        <FontAwesomeIcon icon={faVolumeLow} />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
        <FontAwesomeIcon icon={faVolumeHigh} />
      </div>

      <ul className="music-panel__list">
        {tracks.map((t, i) => (
          <li key={t.id}>
            <button
              className={`music-panel__list-item ${i === currentIndex ? "is-active" : ""}`}
              onClick={() => selectTrack(i)}
            >
              <span className="music-panel__list-index">
                {i === currentIndex && isPlaying ? <FontAwesomeIcon icon={faMusic} /> : i + 1}
              </span>
              <span className="music-panel__list-title">{t.title}</span>
              <span className="music-panel__list-artist">{t.artist}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}