import { RoundedBox } from "@react-three/drei";
import { Interactive } from "./Interactive";
import { useSceneStore } from "../store/useSceneStore";

/** デスク周りの座標の基準点。CameraRigのdeskターゲットとも対応しています。 */
export const DESK_POSITION: [number, number, number] = [0.6, 0, -2.6];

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

      {/* 本の山 -> Works */}
      <Interactive id="works" position={[0.55, 0.89, 0.28]} ringRadius={0.24} onSelect={() => handleObjectClick("works")}>
        {[
          { color: "#ff9a76", y: 0.02, s: [0.3, 0.05, 0.22] },
          { color: "#8ecae6", y: 0.075, s: [0.27, 0.05, 0.2] },
          { color: "#f2c14e", y: 0.13, s: [0.24, 0.05, 0.18], rot: 0.15 },
        ].map((b, i) => (
          <mesh key={i} position={[0, b.y, 0]} rotation={[0, b.rot ?? 0, 0]} castShadow>
            <boxGeometry args={b.s as [number, number, number]} />
            <meshStandardMaterial color={b.color} flatShading />
          </mesh>
        ))}
      </Interactive>

      {/* スマホ -> GitHub/SNS/Contact */}
      <Interactive id="contact" position={[-0.15, 0.89, -0.28]} ringRadius={0.2} onSelect={() => handleObjectClick("contact")}>
        <RoundedBox args={[0.16, 0.02, 0.3]} radius={0.02} smoothness={2} position={[0, 0.01, 0]} rotation={[0, 0.3, 0]} castShadow>
          <meshStandardMaterial color="#4a4640" flatShading />
        </RoundedBox>
        <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0.3, 0]}>
          <planeGeometry args={[0.12, 0.24]} />
          <meshStandardMaterial color="#ff8c69" emissive="#ff8c69" emissiveIntensity={0.4} flatShading />
        </mesh>
      </Interactive>
    </group>
  );
}
