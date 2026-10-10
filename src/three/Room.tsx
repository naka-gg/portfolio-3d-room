import { useMemo } from "react";
import { useEffect } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { createWoodFloorTexture } from "./textures/woodFloor";
import { useSceneStore } from "../store/useSceneStore";

/* ================= 奥の壁・窓穴の設定 ================= */
/** 奥の壁の寸法・位置(元の RoundedBox と同じ値) */
const BACK_WALL = { width: 6.2, height: 4.2, thickness: 0.15, cx: 0, cy: 2.05, cz: -3.05 };
/** 壁の角の丸み(面取り量)。元の radius 0.06 より控えめにして穴の縁が広がりすぎないようにしている */
const WALL_BEVEL = 0.03;
/** 窓穴を開けるブラインドの id(furniture.ts の id と一致させる) */
const WINDOW_IDS = ["WindowSlide", "WindowSlide2"] as const;
/** Window Blinds.glb のスラット部分の実寸(scale=1 のとき) */
const BLIND_WIDTH = 1.52;
const BLIND_HEIGHT = 1.914;
/** ブラインドの見た目の中心が、モデル原点から上にずれている量(scale=1 のとき) */
const BLIND_CENTER_Y = 0.023;
/** 穴をブラインドよりどれだけ小さくするか(ワールド単位・合計値)。大きいほど穴が小さくなる */
const HOLE_SHRINK_W = 0.1;
const HOLE_SHRINK_H = 0.12;
/* ====================================================== */

interface WindowHole {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 窓穴付きの奥の壁ジオメトリを作る */
function createBackWallGeometry(holes: WindowHole[]): THREE.ExtrudeGeometry {
  const { width, height, thickness, cy } = BACK_WALL;
  const x0 = -width / 2;
  const x1 = width / 2;
  const y0 = cy - height / 2;
  const y1 = cy + height / 2;

  const shape = new THREE.Shape();
  shape.moveTo(x0, y0);
  shape.lineTo(x1, y0);
  shape.lineTo(x1, y1);
  shape.lineTo(x0, y1);
  shape.closePath();

  holes.forEach(({ x, y, w, h }) => {
    const hole = new THREE.Path();
    hole.moveTo(x - w / 2, y - h / 2);
    hole.lineTo(x + w / 2, y - h / 2);
    hole.lineTo(x + w / 2, y + h / 2);
    hole.lineTo(x - w / 2, y + h / 2);
    hole.closePath();
    shape.holes.push(hole);
  });

  return new THREE.ExtrudeGeometry(shape, {
    // 総厚み = depth + bevelThickness*2 = thickness になるようにする
    depth: thickness - WALL_BEVEL * 2,
    bevelEnabled: true,
    bevelThickness: WALL_BEVEL,
    bevelSize: WALL_BEVEL,
    // 壁の側面(一番外側)が元の寸法になるよう、面取りぶんだけ内側へずらす
    bevelOffset: -WALL_BEVEL,
    bevelSegments: 2,
    curveSegments: 1,
  });
}

/**
 * 部屋の外殻(床・壁など)
 */
export function Room() {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const toggleTimeOfDay = useSceneStore((s) => s.toggleTimeOfDay);
  const isNight = timeOfDay === "night";
  const floorTexture = useMemo(() => createWoodFloorTexture(), []);

// ブラインドの配置(配置調整モードで動かすと、窓穴も追従する)
  const blind1 = useSceneStore((s) => s.furnitureLayout[WINDOW_IDS[0]]);
  const blind2 = useSceneStore((s) => s.furnitureLayout[WINDOW_IDS[1]]);

  const backWallGeometry = useMemo(() => {
    const holes: WindowHole[] = [blind1, blind2]
      .filter((t): t is NonNullable<typeof t> => !!t)
      .map((t) => ({
        x: t.position[0],
        y: t.position[1] + BLIND_CENTER_Y * t.scale,
        w: BLIND_WIDTH * t.scale - HOLE_SHRINK_W,
        h: BLIND_HEIGHT * t.scale - HOLE_SHRINK_H,
      }));
    return createBackWallGeometry(holes);
  }, [blind1, blind2]);

  useEffect(() => () => backWallGeometry.dispose(), [backWallGeometry]);

  const wallColor = isNight ? "#fff6ea" : "#fff6ea";
  const wallColorSide = isNight ? "#f7ecd9" : "#f7ecd9";

  return (
    <group>
      {/* 床(フローリング調テクスチャ) */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[6.2, 0.1, 6.2]} />
        <meshStandardMaterial map={floorTexture} flatShading />
      </mesh>

      {/* 奥の壁(窓穴付き。穴の位置はブラインドの配置から自動計算) */}
      <mesh
        geometry={backWallGeometry}
        position={[0, 0, BACK_WALL.cz - BACK_WALL.thickness / 2 + WALL_BEVEL]}
        receiveShadow
      >
        <meshStandardMaterial color={wallColor} flatShading />
      </mesh>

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
