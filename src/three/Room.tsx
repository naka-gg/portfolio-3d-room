import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { createWoodFloorTexture } from "./textures/woodFloor";
import { Cactus } from "./Cactus";
import { useSceneStore } from "../store/useSceneStore";

/**
 * 部屋の外殻(床・壁・窓・ラグ・サボテン・棚)。
 * すべてプリミティブジオメトリで構成したローポリ風プレースホルダーです。
 * Kenneyなどから取得した実際の3Dモデル(.glb)に差し替える場合は、
 * README.mdの「素材の差し替え方」を参照してください。
 *
 * v2: 部屋をコンパクトに縮小し、床をフローリング調テクスチャに変更。
 *     画面右上のスイッチで朝(day) / 夜(night)の雰囲気を切り替え可能。
 */
export function Room() {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const isNight = timeOfDay === "night";
  const floorTexture = useMemo(() => createWoodFloorTexture(), []);

  const wallColor = isNight ? "#3b3a4a" : "#fff6ea";
  const wallColorSide = isNight ? "#34333f" : "#f7ecd9";
  const windowGlassColor = isNight ? "#1c2340" : "#8ecae6";
  const windowGlow = isNight ? "#4a5cad" : "#8ecae6";

  return (
    <group>
      {/* 床(フローリング調テクスチャ) */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[6.2, 0.1, 6.2]} />
        <meshStandardMaterial map={floorTexture} flatShading />
      </mesh>

      {/* ラグ */}
      <mesh position={[0.3, 0.011, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.35, 24]} />
        <meshStandardMaterial color={isNight ? "#c9694c" : "#ff9a76"} flatShading />
      </mesh>
      <mesh position={[0.3, 0.016, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.0, 1.1, 24]} />
        <meshStandardMaterial color="#fff6ea" flatShading />
      </mesh>

      {/* 奥の壁 */}
      <RoundedBox args={[6.2, 4.2, 0.15]} radius={0.06} smoothness={2} position={[0, 2.05, -3.05]} receiveShadow>
        <meshStandardMaterial color={wallColor} flatShading />
      </RoundedBox>

      {/* 左の壁 */}
      <RoundedBox args={[0.15, 4.2, 6.2]} radius={0.06} smoothness={2} position={[-3.05, 2.05, 0]} receiveShadow>
        <meshStandardMaterial color={wallColorSide} flatShading />
      </RoundedBox>

      {/* 天井まわりのアクセントライン(発光) */}
      <mesh position={[0, 4.05, -2.98]}>
        <boxGeometry args={[6.0, 0.06, 0.06]} />
        <meshStandardMaterial
          color={isNight ? "#ffe1b8" : "#ffffff"}
          emissive={isNight ? "#ffcf8f" : "#ffffff"}
          emissiveIntensity={isNight ? 0.9 : 0.15}
          flatShading
        />
      </mesh>

      {/* 窓の枠 */}
      <mesh position={[-1.2, 2.5, -2.97]}>
        <boxGeometry args={[1.8, 1.3, 0.12]} />
        <meshStandardMaterial color="#d9a066" flatShading />
      </mesh>
      <mesh position={[-1.2, 2.5, -2.95]}>
        <boxGeometry args={[1.55, 1.05, 0.08]} />
        <meshStandardMaterial
          color={windowGlassColor}
          flatShading
          emissive={windowGlow}
          emissiveIntensity={isNight ? 0.35 : 0.25}
        />
      </mesh>
      {/* 窓枠の十字桟 */}
      <mesh position={[-1.2, 2.5, -2.9]}>
        <boxGeometry args={[0.07, 1.05, 0.05]} />
        <meshStandardMaterial color="#d9a066" flatShading />
      </mesh>
      <mesh position={[-1.2, 2.5, -2.9]}>
        <boxGeometry args={[1.55, 0.07, 0.05]} />
        <meshStandardMaterial color="#d9a066" flatShading />
      </mesh>

      {/* 窓の外の雲(昼) / 星(夜) */}
      {!isNight && (
        <>
          <mesh position={[-2.0, 2.85, -3.4]}>
            <icosahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color="#ffffff" flatShading />
          </mesh>
          <mesh position={[-1.7, 2.7, -3.4]}>
            <icosahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#ffffff" flatShading />
          </mesh>
        </>
      )}
      {isNight && (
        <>
          <mesh position={[-1.9, 2.9, -3.4]}>
            <icosahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#f4ede0" emissive="#f4ede0" emissiveIntensity={0.6} flatShading />
          </mesh>
          {[
            [-2.15, 2.6, -3.4],
            [-1.55, 2.95, -3.4],
            [-1.35, 2.55, -3.4],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
            </mesh>
          ))}
        </>
      )}

      {/* 壁掛け棚 + 本(背景の装飾) */}
      <mesh position={[1.9, 2.55, -2.93]} castShadow>
        <boxGeometry args={[1.15, 0.07, 0.28]} />
        <meshStandardMaterial color="#c89f7c" flatShading />
      </mesh>
      {["#ff9a76", "#7fd1ae", "#8ecae6", "#f2c14e"].map((color, i) => (
        <group key={color} position={[1.55 + i * 0.17, 2.72, -2.9]}>
          <mesh castShadow>
            <boxGeometry args={[0.13, 0.26, 0.18]} />
            <meshStandardMaterial color={color} flatShading />
          </mesh>
          {/* ページ部分(白) */}
          <mesh position={[0, 0.135, 0.005]}>
            <boxGeometry args={[0.1, 0.02, 0.15]} />
            <meshStandardMaterial color="#fbf7ee" flatShading />
          </mesh>
        </group>
      ))}

      {/* サボテン */}
      <Cactus position={[-2.5, 0, 1.3]} />

      {/* 天井のペンダントライト */}
      <group position={[0.3, 3.95, -1]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.9, 6]} />
          <meshStandardMaterial color="#c9c2b4" />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <coneGeometry args={[0.3, 0.25, 12, 1, true]} />
          <meshStandardMaterial color="#ff9a76" flatShading side={2} />
        </mesh>
        <pointLight
          position={[0, -0.6, 0]}
          intensity={isNight ? 1.1 : 0.4}
          color="#ffe1b8"
          distance={isNight ? 5 : 3.5}
        />
      </group>
    </group>
  );
}