import { useSceneStore } from "../store/useSceneStore";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSun, faMoon } from "@fortawesome/free-solid-svg-icons";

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
      <FontAwesomeIcon icon={isNight ? faMoon : faSun} fixedWidth />
    </button>
  );
}
