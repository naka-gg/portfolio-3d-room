import { useProgress } from "@react-three/drei";
import "./loadingOverlay.css";

/**
 * .glb などの3Dアセットを読み込む際のローディング表示。
 * 現在はプリミティブ形状のみのため一瞬で消えますが、
 * 実素材に差し替えた際にそのまま活用できます。
 */
export function LoadingOverlay() {
  const { active, progress } = useProgress();

  if (!active) return null;

  return (
    <div className="loading-overlay">
      <div className="loading-overlay__card">
        <div className="loading-overlay__spinner" />
        <p>Loading room… {Math.round(progress)}%</p>
      </div>
    </div>
  );
}
