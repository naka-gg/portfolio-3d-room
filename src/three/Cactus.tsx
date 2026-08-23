/**
 * かわいいローポリのサボテン(植木鉢入り)。
 * 以前の観葉植物と差し替え。
 */
export function Cactus({ position = [0, 0, 0] as [number, number, number] }) {
  return (
    <group position={position}>
      {/* 植木鉢 */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.32, 8]} />
        <meshStandardMaterial color="#e0855f" flatShading />
      </mesh>
      <mesh position={[0, 0.33, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.22, 0.06, 8]} />
        <meshStandardMaterial color="#c96f4a" flatShading />
      </mesh>

      {/* 土 */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 8]} />
        <meshStandardMaterial color="#5b4331" flatShading />
      </mesh>

      {/* サボテンの幹 */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.17, 0.5, 8]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <sphereGeometry args={[0.15, 8, 6]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>

      {/* 腕(右) */}
      <mesh position={[0.19, 0.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 0.18, 6]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>
      <mesh position={[0.28, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.28, 6]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>
      <mesh position={[0.28, 0.87, 0]} castShadow>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>

      {/* 腕(左・小さめ) */}
      <mesh position={[-0.16, 0.52, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 0.14, 6]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>
      <mesh position={[-0.23, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.2, 6]} />
        <meshStandardMaterial color="#6fae5c" flatShading />
      </mesh>

      {/* 花 */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <icosahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial color="#ff9ac0" flatShading />
      </mesh>
    </group>
  );
}