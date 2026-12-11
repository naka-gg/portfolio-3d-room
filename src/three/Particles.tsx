import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** ふわふわ浮遊する光の粒(部屋の雰囲気づくり用のシグネチャ演出) */
export function Particles({ count = 22 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      // 意図的: 粒の配置は読み込みのたびにランダムでよい。useMemo 内なので再描画では変わらない
      Array.from({ length: count }, () => ({
        x: THREE.MathUtils.randFloatSpread(7),
        // oxlint-disable-next-line react/purity
        y: Math.random() * 3 + 0.4,
        z: THREE.MathUtils.randFloatSpread(6) - 1,
        // oxlint-disable-next-line react/purity
        speed: Math.random() * 0.3 + 0.15,
        // oxlint-disable-next-line react/purity
        offset: Math.random() * Math.PI * 2,
      })),
    [count]
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    seeds.forEach((s, i) => {
      dummy.position.set(
        s.x + Math.sin(t * s.speed + s.offset) * 0.3,
        s.y + Math.sin(t * s.speed * 1.4 + s.offset) * 0.2,
        s.z + Math.cos(t * s.speed + s.offset) * 0.3
      );
      const scale = 0.02 + Math.sin(t * s.speed + s.offset) * 0.006;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#ffe1b8" transparent opacity={0.7} />
    </instancedMesh>
  );
}
