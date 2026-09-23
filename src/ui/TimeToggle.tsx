import { useSceneStore } from "../store/useSceneStore";

/** 画面右上に配置する朝/夜切り替えスイッチ */
export function TimeToggle() {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const toggleTimeOfDay = useSceneStore((s) => s.toggleTimeOfDay);
  const isNight = timeOfDay === "night";

  return (
    <button
      className="hud__icon-btn"
      onClick={toggleTimeOfDay}
      aria-label={isNight ? "昼モードに切り替え" : "夜モードに切り替え"}
    >
      {isNight ? "🌙"+ '\uFE0E' : "☀"+ '\uFE0E'}
    </button>
  );
}
