import { useEffect, useMemo, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { ISourceOptions } from "@tsparticles/engine";
import { useSceneStore } from "../store/useSceneStore";

/** 部屋の領域外に表示する、星座風パーティクル背景(Canvasの背面に配置) */
export function ParticlesBackground() {
  const [ready, setReady] = useState(false);
  const isNight = useSceneStore((s) => s.timeOfDay === "night");

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setReady(true));
  }, []);

  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 60,
      detectRetina: true,
      interactivity: {
        // 3D Canvasが前面にあるため、window全体でマウス/タッチを検出する
        detectsOn: "window",
        events: {
          onHover: { enable: true, mode: "grab" }, // カーソルに向かって線が伸びる
          onClick: { enable: true, mode: "push" }, // クリック/タップで点が増える
        },
        modes: {
          grab: { distance: 170, links: { opacity: 0.7 } },
          push: { quantity: 3 },
        },
      },
      particles: {
        number: { value: 80, density: { enable: true } },
        color: { value: "#ffffff" },
        opacity: { value: 0.6 },
        size: { value: { min: 1, max: 2.5 } },
        links: {
          enable: true,
          color: "#ffffff",
          distance: 150,
          opacity: 0.35,
          width: 1,
        },
        move: {
          enable: true,
          speed: 0.6,
          outModes: { default: "bounce" },
        },
      },
    }),
    []
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        backgroundColor: isNight ? "#2b2927" : "#d86e22",
        transition: "background-color 0.4s ease",
      }}
    >
      {ready && <Particles id="tsparticles" options={options} style={{ width: "100%", height: "100%" }} />}
    </div>
  );
}