import { useGLTF } from "@react-three/drei";
import { GltfModel } from "./GltfModel";
import { FURNITURE_REGISTRY } from "../data/furniture";
import { useSceneStore } from "../store/useSceneStore";

/** クリックすると音楽プレイヤーパネルを開く家具のid一覧(レコードプレーヤー一式) */
const MUSIC_CLICKABLE_IDS = new Set([
   "Record player",
   "Record",
   "guitarAmp",
   "guitar",
   "midi_controller",
   "mp3_player",
   "headphone",
 ]);

/**
 * デスク以外の家具・小物をまとめて描画するコンポーネント。
 * 中身は src/data/furniture.ts のレジストリから自動生成されるので、
 * 新しい素材を増やすときはこのファイルではなく furniture.ts を編集してください。
 */
export function Furniture() {
  const layout = useSceneStore((s) => s.furnitureLayout);
  const openPanel = useSceneStore((s) => s.openPanel);

  return (
    <>
      {FURNITURE_REGISTRY.map((item) => {
        const t = layout[item.id];
        if (!t) return null;

        const model = (
          <GltfModel
            path={item.path}
            rotation={t.rotation}
            scale={t.scale}
            recolor={item.recolor}
            nightGlow={item.nightGlow}
            autoFit={item.autoFit}
          />
        );

        if (MUSIC_CLICKABLE_IDS.has(item.id)) {
          return (
            <group
              key={item.id}
              position={t.position}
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
                openPanel("music");
              }}
            >
              {model}
            </group>
          );
        }

        return (
          <group key={item.id} position={t.position}>
            {model}
          </group>
        );
      })}
    </>
  );
}

FURNITURE_REGISTRY.forEach((item) => useGLTF.preload(item.path));