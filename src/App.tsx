import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Experience } from "./three/Experience";
import { HUD } from "./ui/HUD";
import { InfoPanel } from "./ui/InfoPanel";
import { LoadingOverlay } from "./ui/LoadingOverlay";
import { EditPanel } from "./ui/EditPanel";
import { TitleOverlay } from "./ui/TitleOverlay";
import { ParticlesBackground } from "./ui/ParticlesBackground";
import { useSceneStore } from "./store/useSceneStore";

export default function App() {
  const isEditMode = useSceneStore((s) => s.isEditMode);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <ParticlesBackground />
      <Canvas
        shadows
        camera={{ fov: 42, near: 0.1, far: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>

      <LoadingOverlay />
      <TitleOverlay />
      <HUD />
      <InfoPanel />
      {isEditMode && <EditPanel />}
    </div>
  );
}
