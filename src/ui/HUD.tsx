import { useSceneStore } from "../store/useSceneStore";
import { aboutMe } from "../data/content";
import { TimeToggle } from "./TimeToggle";
import "./hud.css";

export function HUD() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const activePanel = useSceneStore((s) => s.activePanel);
  const goToOverview = useSceneStore((s) => s.goToOverview);

  return (
    <div className="hud">
      <div className="hud__brand">
        <span className="hud__brand-name">{aboutMe.name}</span>
        <span className="hud__brand-role">{aboutMe.role}</span>
      </div>

      <TimeToggle />

      {viewMode === "desk" && (
        <button className="hud__back" onClick={goToOverview}>
          ← 部屋にもどる
        </button>
      )}

      {!activePanel && (
        <div className="hud__hint">
          {viewMode === "overview"
            ? "デスクか椅子をクリックしてズームイン"
            : "机の上のアイテムをクリックしてね"}
        </div>
      )}
    </div>
  );
}