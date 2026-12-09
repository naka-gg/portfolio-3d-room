import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Experience } from "./three/Experience";
import { HUD } from "./ui/HUD";
import { InfoPanel } from "./ui/InfoPanel";
import { LoadingOverlay } from "./ui/LoadingOverlay";
// 配置調整モードは管理者専用のため無効化(使うときはここと下記2箇所のコメントを外す)
// import { EditPanel } from "./ui/EditPanel";
import { TitleOverlay } from "./ui/TitleOverlay";
import { ShootingStarA } from "./ui/ShootingStarA";
import { useSceneStore, SCENE_BG } from "./store/useSceneStore";

export default function App() {
  // const isEditMode = useSceneStore((s) => s.isEditMode);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);

  // ブラウザのステータスバー・ツールバー周りの色を、3Dシーンの背景色(昼/夜)に合わせる。
  // (iOS Safariでは、ページ背景色や theme-color がバーの色として使われるため)
  useEffect(() => {
    const color = SCENE_BG[timeOfDay];
    document.documentElement.style.setProperty("--scene-bg", color);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [timeOfDay]);

  return (
    <div className="app-root">
      {/* 3D部屋はツールバーの裏まで画面いっぱいに描く(ボタン類は .app-root 内=見えている範囲に置く) */}
      <div className="app-canvas">
        <Canvas
          shadows
          camera={{ fov: 42, near: 0.1, far: 250 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </div>

      {/* iOS Safari(26〜)は、画面の上端・下端にある固定要素の背景色を見てバーの色を決めるため、
          シーンと同色の細い帯を上下の端に置いておく(3Dのcanvasは色を判定できず無視されるため) */}
      <div className="edge-tint edge-tint--top" aria-hidden="true" />
      <div className="edge-tint edge-tint--bottom" aria-hidden="true" />

      <LoadingOverlay />
      <TitleOverlay />
      <HUD />
      <InfoPanel />
      {/* {isEditMode && <EditPanel />} */}
      <ShootingStarA />
    </div>
  );
}
