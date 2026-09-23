import { useSceneStore } from "../store/useSceneStore";
import { TimeToggle } from "./TimeToggle";
import "./hud.css";

export function HUD() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToOverview = useSceneStore((s) => s.goToOverview);
  const isEditMode = useSceneStore((s) => s.isEditMode);
  const toggleEditMode = useSceneStore((s) => s.toggleEditMode);

  return (
    <div className="hud">
      

      <TimeToggle />

      <button
        className={`hud__edit-toggle ${isEditMode ? "is-active" : ""}`}
        onClick={toggleEditMode}
      >
        🛠
      </button>

      {viewMode === "desk" && !isEditMode && (
        <button className="hud__back" onClick={goToOverview}>
          ←
        </button>
      )}

    </div>
  );
}
