import { RoundedBox } from "@react-three/drei";

/**
 * 部屋の外殻(床・壁・窓・ラグ・観葉植物・棚)。
 * すべてプリミティブジオメトリで構成したローポリ風プレースホルダーです。
 * Kenneyなどから取得した実際の3Dモデル(.glb)に差し替える場合は、
 * README.mdの「素材の差し替え方」を参照してください。
 */
export function Room() {
  return (
    <group>
      {/* 床 */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10, 0.1, 10]} />
        <meshStandardMaterial color="#e8c39e" flatShading />
      </mesh>

      {/* ラグ */}
      <mesh position={[0.4, 0.01, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.1, 24]} />
        <meshStandardMaterial color="#ff9a76" flatShading />
      </mesh>
      <mesh position={[0.4, 0.015, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.7, 24]} />
        <meshStandardMaterial color="#fff6ea" flatShading />
      </mesh>

      {/* 奥の壁 */}
      <RoundedBox args={[10, 5.4, 0.15]} radius={0.08} smoothness={2} position={[0, 2.65, -3.5]} receiveShadow>
        <meshStandardMaterial color="#fff6ea" flatShading />
      </RoundedBox>

      {/* 左の壁 */}
      <RoundedBox args={[0.15, 5.4, 10]} radius={0.08} smoothness={2} position={[-4.5, 2.65, 0]} receiveShadow>
        <meshStandardMaterial color="#f7ecd9" flatShading />
      </RoundedBox>

      {/* 窓の枠 */}
      <mesh position={[-1.6, 3, -3.42]}>
        <boxGeometry args={[2.4, 1.6, 0.12]} />
        <meshStandardMaterial color="#d9a066" flatShading />
      </mesh>
      <mesh position={[-1.6, 3, -3.4]}>
        <boxGeometry args={[2.1, 1.3, 0.08]} />
        <meshStandardMaterial color="#8ecae6" flatShading emissive="#8ecae6" emissiveIntensity={0.25} />
      </mesh>
      {/* 窓枠の十字桟 */}
      <mesh position={[-1.6, 3, -3.35]}>
        <boxGeometry args={[0.08, 1.3, 0.05]} />
        <meshStandardMaterial color="#d9a066" flatShading />
      </mesh>
      <mesh position={[-1.6, 3, -3.35]}>
        <boxGeometry args={[2.1, 0.08, 0.05]} />
        <meshStandardMaterial color="#d9a066" flatShading />
      </mesh>
      {/* 窓の外の雲(ローポリ) */}
      <mesh position={[-2.6, 3.5, -4]}>
        <icosahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#ffffff" flatShading />
      </mesh>
      <mesh position={[-2.2, 3.3, -4]}>
        <icosahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color="#ffffff" flatShading />
      </mesh>

      {/* 壁掛け棚 + 本(背景の装飾) */}
      <mesh position={[2.6, 3.3, -3.4]} castShadow>
        <boxGeometry args={[1.6, 0.08, 0.35]} />
        <meshStandardMaterial color="#c89f7c" flatShading />
      </mesh>
      {["#ff9a76", "#7fd1ae", "#8ecae6", "#f2c14e"].map((color, i) => (
        <mesh key={color} position={[2.1 + i * 0.22, 3.5, -3.35]} castShadow>
          <boxGeometry args={[0.16, 0.32, 0.22]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      ))}

      {/* 観葉植物(ローポリ) */}
      <group position={[-3.4, 0, 1.6]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.6, 8]} />
          <meshStandardMaterial color="#e0a86f" flatShading />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#6fbf8f" flatShading />
        </mesh>
        <mesh position={[0.25, 1.15, 0.1]} castShadow>
          <icosahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#7fd1ae" flatShading />
        </mesh>
        <mesh position={[-0.22, 1.05, -0.15]} castShadow>
          <icosahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#58b891" flatShading />
        </mesh>
      </group>

      {/* 天井のペンダントライト */}
      <group position={[0.4, 4.9, -1]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 1.2, 6]} />
          <meshStandardMaterial color="#c9c2b4" />
        </mesh>
        <mesh position={[0, -0.65, 0]}>
          <coneGeometry args={[0.35, 0.3, 12, 1, true]} />
          <meshStandardMaterial color="#ff9a76" flatShading side={2} />
        </mesh>
        <pointLight position={[0, -0.75, 0]} intensity={0.5} color="#ffe1b8" distance={4} />
      </group>
    </group>
  );
}
