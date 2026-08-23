import { useSceneStore } from "../store/useSceneStore";
import "./timeToggle.css";

/** 画面右上に配置する朝/夜切り替えスイッチ */
export function TimeToggle() {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const toggleTimeOfDay = useSceneStore((s) => s.toggleTimeOfDay);
  const isNight = timeOfDay === "night";

  return (
    <button
      className={`time-toggle ${isNight ? "time-toggle--night" : "time-toggle--day"}`}
      onClick={toggleTimeOfDay}
      aria-label={isNight ? "昼モードに切り替え" : "夜モードに切り替え"}
    >
      <span className="time-toggle__track">
        <span className="time-toggle__thumb">{isNight ? "🌙" : "☀️"}</span>
      </span>
    </button>
  );
}
