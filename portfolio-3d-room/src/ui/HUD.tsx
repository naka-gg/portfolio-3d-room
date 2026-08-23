import { useSceneStore } from "../store/useSceneStore";
import { aboutMe } from "../data/content";
import { TimeToggle } from "./TimeToggle";
import "./hud.css";

export function HUD() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const activePanel = useSceneStore((s) => s.activePanel);
  const goToOverview = useSceneStore((s) => s.goToOverview);
  const isEditMode = useSceneStore((s) => s.isEditMode);
  const toggleEditMode = useSceneStore((s) => s.toggleEditMode);

  return (
    <div className="hud">
      <div className="hud__brand">
        <span className="hud__brand-name">{aboutMe.name}</span>
        <span className="hud__brand-role">{aboutMe.role}</span>
      </div>

      <TimeToggle />

      <button
        className={`hud__edit-toggle ${isEditMode ? "is-active" : ""}`}
        onClick={toggleEditMode}
      >
        🛠 配置調整
      </button>

      {viewMode === "desk" && !isEditMode && (
        <button className="hud__back" onClick={goToOverview}>
          ← 部屋にもどる
        </button>
      )}

      {!activePanel && !isEditMode && (
        <div className="hud__hint">
          {viewMode === "overview"
            ? "デスクか椅子をクリックしてズームイン"
            : "机の上のアイテムをクリックしてね"}
        </div>
      )}
    </div>
  );
}
