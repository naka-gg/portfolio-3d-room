import { useSceneStore } from "../store/useSceneStore";
import { TimeToggle } from "./TimeToggle";
import { BgmPlayer } from "./BgmPlayer";
import "./hud.css";

export function HUD() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToOverview = useSceneStore((s) => s.goToOverview);
  const isEditMode = useSceneStore((s) => s.isEditMode);
  const toggleEditMode = useSceneStore((s) => s.toggleEditMode);

  return (
    <div className="hud">
      <div className="hud__control-bar">
        <button
          className={`hud__icon-btn ${isEditMode ? "is-active" : ""}`}
          onClick={toggleEditMode}
          aria-label="配置調整モード切り替え"
        >
          🛠
        </button>
        <TimeToggle />
        <BgmPlayer />
      </div>

      {viewMode === "desk" && !isEditMode && (
        <button className="hud__back" onClick={goToOverview}>
          ←
        </button>
      )}
      
    </div>
  );
}
