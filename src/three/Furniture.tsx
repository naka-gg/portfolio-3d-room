import { useGLTF } from "@react-three/drei";
import { GltfModel } from "./GltfModel";
import { FURNITURE_REGISTRY } from "../data/furniture";
import { useSceneStore } from "../store/useSceneStore";

/**
 * デスク以外の家具・小物をまとめて描画するコンポーネント。
 * 中身は src/data/furniture.ts のレジストリから自動生成されるので、
 * 新しい素材を増やすときはこのファイルではなく furniture.ts を編集してください。
 */
export function Furniture() {
  const layout = useSceneStore((s) => s.furnitureLayout);

  return (
    <>
      {FURNITURE_REGISTRY.map((item) => {
        const t = layout[item.id];
        if (!t) return null;
        return (
          <GltfModel
            key={item.id}
            path={item.path}
            position={t.position}
            rotation={t.rotation}
            scale={t.scale}
            recolor={item.recolor}
            nightGlow={item.nightGlow}
            autoFit={item.autoFit}
          />
        );
      })}
    </>
  );
}

FURNITURE_REGISTRY.forEach((item) => useGLTF.preload(item.path));
