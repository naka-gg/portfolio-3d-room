import { useGLTF } from "@react-three/drei";
import { GltfModel } from "./GltfModel";
import { FURNITURE_REGISTRY } from "../data/furniture";
import { useSceneStore, type PanelId } from "../store/useSceneStore";

/** クリックでパネルを開く家具のid → 開くパネルの対応表 */
const PANEL_BY_FURNITURE_ID: Record<string, PanelId> = {
  // 音楽プレイヤー(レコードプレーヤー一式)
  "Record player": "music",
  "Record": "music",
  "guitarAmp": "music",
  "guitar": "music",
  "midi_controller": "music",
  "mp3_player": "music",
  "headphone": "music",
  // Guide
  "wall_corkboard": "guide",
  // Credit
  "wall_art_01": "credit",
  "wall_art_02": "credit",
};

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

        const panelId = PANEL_BY_FURNITURE_ID[item.id];
        if (panelId) {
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
                openPanel(panelId);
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