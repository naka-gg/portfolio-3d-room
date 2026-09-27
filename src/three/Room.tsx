import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { createWoodFloorTexture } from "./textures/woodFloor";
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
  const toggleTimeOfDay = useSceneStore((s) => s.toggleTimeOfDay);
  const isNight = timeOfDay === "night";
  const floorTexture = useMemo(() => createWoodFloorTexture(), []);

  const wallColor = isNight ? "#fff6ea" : "#fff6ea";
  const wallColorSide = isNight ? "#f7ecd9" : "#f7ecd9";

  return (
    <group>
      {/* 床(フローリング調テクスチャ) */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[6.2, 0.1, 6.2]} />
        <meshStandardMaterial map={floorTexture} flatShading />
      </mesh>

      {/* 奥の壁 */}
      <RoundedBox args={[6.2, 4.2, 0.15]} radius={0.06} smoothness={2} position={[0, 2.05, -3.05]} receiveShadow>
        <meshStandardMaterial color={wallColor} flatShading />
      </RoundedBox>

      {/* 左の壁 */}
      <RoundedBox args={[0.15, 4.2, 6.2]} radius={0.06} smoothness={2} position={[-3.05, 2.05, 0]} receiveShadow>
        <meshStandardMaterial color={wallColorSide} flatShading />
      </RoundedBox>

      {/* 天井まわりのアクセントライン(発光) — 奥の壁 */}
      <mesh position={[0, 4.05, -2.98]}>
        <boxGeometry args={[6.0, 0.06, 0.06]} />
        <meshStandardMaterial
          color={isNight ? "#ffe1b8" : "#ffffff"}
          emissive={isNight ? "#ffcf8f" : "#ffffff"}
          emissiveIntensity={isNight ? 0.9 : 0.15}
          flatShading
        />
      </mesh>

      {/* 天井まわりのアクセントライン(発光) — 左の壁 */}
      <mesh position={[-2.98, 4.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[6.0, 0.06, 0.06]} />
        <meshStandardMaterial
          color={isNight ? "#ffe1b8" : "#ffffff"}
          emissive={isNight ? "#ffcf8f" : "#ffffff"}
          emissiveIntensity={isNight ? 0.9 : 0.15}
          flatShading
        />
      </mesh>

      {/* 壁掛け棚(装飾) */}
      <mesh position={[1.9, 2.55, -2.93]} castShadow>
        <boxGeometry args={[1.15, 0.07, 0.28]} />
        <meshStandardMaterial color="#c89f7c" flatShading />
      </mesh>

      {/* 天井のペンダントライト */}
      <group
       position={[0.3, 3.95, -1]}
       onPointerOver={(e) => {
         e.stopPropagation();
         document.body.style.cursor = "pointer";
       }}
       onPointerOut={(e) => {
         e.stopPropagation();
         document.body.style.cursor = "auto";
       }}
       onClick={(e) => {
         e.stopPropagation();
         toggleTimeOfDay();
       }}
     >
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.9, 6]} />
          <meshStandardMaterial color="#c9c2b4" />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <coneGeometry args={[0.3, 0.25, 12, 1, true]} />
          <meshStandardMaterial color="#f5845b" flatShading side={2} />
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
