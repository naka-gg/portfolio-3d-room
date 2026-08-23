import { RoundedBox } from "@react-three/drei";
import { Interactive } from "./Interactive";
import { useSceneStore } from "../store/useSceneStore";

/** デスク周りの座標の基準点。CameraRigのdeskターゲットとも対応しています。 */
export const DESK_POSITION: [number, number, number] = [0.4, 0, -1.7];

/** iPhone風スマホのホーム画面アイコン(色のみのシンプルなグリッド) */
const APP_ICON_COLORS = [
  "#ff9a76",
  "#7fd1ae",
  "#8ecae6",
  "#f2c14e",
  "#c9a7e8",
  "#ff8fb1",
  "#7fd1ae",
  "#8ecae6",
];

export function Desk() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToDesk = useSceneStore((s) => s.goToDesk);
  const openPanel = useSceneStore((s) => s.openPanel);

  // 部屋全体を見ている間は、デスク/椅子クリックでズームインさせる
  const handleFurnitureClick = () => {
    if (viewMode === "overview") goToDesk();
  };

  // デスク上のオブジェクトは、ズーム後のみ情報パネルを開く
  const handleObjectClick = (id: "about" | "skills" | "works" | "contact") => {
    if (viewMode === "overview") {
      goToDesk();
      return;
    }
    openPanel(id);
  };

  return (
    <group position={DESK_POSITION}>
      {/* --- 椅子 --- */}
      <group position={[0, 0, 1.1]} onClick={handleFurnitureClick}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.55, 0.08, 0.55]} />
          <meshStandardMaterial color="#8fbf9f" flatShading />
        </mesh>
        <mesh position={[0, 0.85, 0.25]} castShadow>
          <boxGeometry args={[0.55, 0.6, 0.08]} />
          <meshStandardMaterial color="#8fbf9f" flatShading />
        </mesh>
        {[
          [0.22, 0.25, 0.22],
          [-0.22, 0.25, 0.22],
          [0.22, 0.25, -0.22],
          [-0.22, 0.25, -0.22],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.5, 6]} />
            <meshStandardMaterial color="#5f9b78" flatShading />
          </mesh>
        ))}
      </group>

      {/* --- デスク本体 --- */}
      <group onClick={handleFurnitureClick}>
        <RoundedBox args={[1.7, 0.08, 0.9]} radius={0.03} smoothness={2} position={[0, 0.85, 0]} castShadow>
          <meshStandardMaterial color="#d9b38c" flatShading />
        </RoundedBox>
        {[
          [0.75, 0.42, 0.38],
          [-0.75, 0.42, 0.38],
          [0.75, 0.42, -0.38],
          [-0.75, 0.42, -0.38],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <boxGeometry args={[0.08, 0.85, 0.08]} />
            <meshStandardMaterial color="#c89f7c" flatShading />
          </mesh>
        ))}
      </group>

      {/* --- デスク上のオブジェクト群 (クリックでパネル表示) --- */}

      {/* PC/ノートパソコン -> Skills */}
      <Interactive id="skills" position={[0.5, 0.89, -0.15]} ringRadius={0.32} onSelect={() => handleObjectClick("skills")}>
        <mesh position={[0, 0.015, 0.15]} castShadow>
          <boxGeometry args={[0.42, 0.03, 0.28]} />
          <meshStandardMaterial color="#e9e4da" flatShading />
        </mesh>
        <mesh position={[0, 0.17, -0.02]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.28, 0.02]} />
          <meshStandardMaterial color="#e9e4da" flatShading />
        </mesh>
        <mesh position={[0, 0.175, -0.008]} rotation={[-0.25, 0, 0]}>
          <planeGeometry args={[0.36, 0.22]} />
          <meshStandardMaterial color="#7fd1ae" emissive="#7fd1ae" emissiveIntensity={0.55} flatShading />
        </mesh>
      </Interactive>

      {/* 書類 -> About Me */}
      <Interactive id="about" position={[-0.55, 0.89, 0.2]} ringRadius={0.26} onSelect={() => handleObjectClick("about")}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.015, 0.005 + i * 0.012, i * -0.01]} rotation={[0, 0.08 * i, 0]} castShadow>
            <boxGeometry args={[0.26, 0.012, 0.34]} />
            <meshStandardMaterial color={i === 2 ? "#fff6ea" : "#f4ede0"} flatShading />
          </mesh>
        ))}
        <mesh position={[0.02, 0.045, 0.02]} rotation={[0, 0.16, 0]}>
          <boxGeometry args={[0.16, 0.005, 0.02]} />
          <meshStandardMaterial color="#ff8c69" flatShading />
        </mesh>
      </Interactive>

      {/* 本の山 -> Works (側面にページ部分が見えるデザイン) */}
      <Interactive id="works" position={[0.55, 0.89, 0.28]} ringRadius={0.24} onSelect={() => handleObjectClick("works")}>
        {[
          { color: "#ff9a76", y: 0.02, s: [0.3, 0.05, 0.22] as [number, number, number] },
          { color: "#8ecae6", y: 0.075, s: [0.27, 0.05, 0.2] as [number, number, number] },
          { color: "#f2c14e", y: 0.13, s: [0.24, 0.05, 0.18] as [number, number, number], rot: 0.15 },
        ].map((b, i) => (
          <group key={i} position={[0, b.y, 0]} rotation={[0, b.rot ?? 0, 0]}>
            {/* 表紙 */}
            <mesh castShadow>
              <boxGeometry args={b.s} />
              <meshStandardMaterial color={b.color} flatShading />
            </mesh>
            {/* ページ部分(白) — 表紙より少し小さく、片側にオフセットして見せる */}
            <mesh position={[b.s[0] / 2 - 0.012, 0, 0]}>
              <boxGeometry args={[0.02, b.s[1] * 0.7, b.s[2] - 0.02]} />
              <meshStandardMaterial color="#fbf7ee" flatShading />
            </mesh>
          </group>
        ))}
      </Interactive>

      {/* スマホ(iPhone風、ホーム画面表示) -> GitHub/SNS/Contact */}
      <Interactive id="contact" position={[-0.15, 0.89, -0.28]} ringRadius={0.2} onSelect={() => handleObjectClick("contact")}>
        <group rotation={[0, 0.3, 0]}>
          {/* 本体フレーム */}
          <RoundedBox args={[0.15, 0.02, 0.3]} radius={0.028} smoothness={3} position={[0, 0.01, 0]} castShadow>
            <meshStandardMaterial color="#2b2b30" flatShading />
          </RoundedBox>
          {/* 画面(ホーム画面の背景) */}
          <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.13, 0.27]} />
            <meshStandardMaterial color="#f4f1ea" flatShading />
          </mesh>
          {/* アプリアイコン(3x... グリッド) */}
          {APP_ICON_COLORS.map((color, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const x = (col - 1) * 0.038;
            const z = -0.09 + row * 0.045;
            return (
              <mesh key={i} position={[x, 0.022, z]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.026, 0.026]} />
                <meshStandardMaterial color={color} flatShading />
              </mesh>
            );
          })}
          {/* カメラノッチ */}
          <mesh position={[0, 0.022, -0.125]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.007, 8]} />
            <meshStandardMaterial color="#1a1a1d" />
          </mesh>
          {/* ホームインジケーター */}
          <mesh position={[0, 0.022, 0.125]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.045, 0.006]} />
            <meshStandardMaterial color="#c9c4ba" />
          </mesh>
        </group>
      </Interactive>
    </group>
  );
}