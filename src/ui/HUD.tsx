import { useSceneStore } from "../store/useSceneStore";
import { TimeToggle } from "./TimeToggle";
import { BgmPlayer } from "./BgmPlayer";
import "./hud.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faScrewdriverWrench, faArrowsRotate } from "@fortawesome/free-solid-svg-icons";

// ズームイン判定のしきい値(TitleOverlay.tsxと同一基準)
const WHITE_ICON_THRESHOLD = 0.5;

export function HUD() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToOverview = useSceneStore((s) => s.goToOverview);
  const isEditMode = useSceneStore((s) => s.isEditMode);
  const toggleEditMode = useSceneStore((s) => s.toggleEditMode);
  const resetCamera = useSceneStore((s) => s.resetCamera);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const overviewZoomT = useSceneStore((s) => s.overviewZoomT);

  const isCloseZoom = viewMode === "desk" || overviewZoomT >= WHITE_ICON_THRESHOLD;

  return (
    <div className="hud" data-time={timeOfDay}>
      <div
        className="hud__control-bar"
        data-time={timeOfDay}
        data-zoom={isCloseZoom ? "close" : "far"}
      >
        <button className={`hud__icon-btn ${isEditMode ? "is-active" : ""}`} onClick={toggleEditMode} aria-label="配置調整モード切り替え">
          <FontAwesomeIcon icon={faScrewdriverWrench} fixedWidth />
        </button>
        <button className="hud__icon-btn" onClick={resetCamera} aria-label="視点をリセット">
          <FontAwesomeIcon icon={faArrowsRotate} fixedWidth />
        </button>
        <TimeToggle />
        <BgmPlayer />
      </div>

      {viewMode === "desk" && !isEditMode && (
        <button className="hud__back" onClick={goToOverview}>
         ← Back
        </button>
      )}
      
    </div>
  );
}
