import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import type { Object3D } from "three";

interface GltfModelProps {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * .glb/.gltf モデルを読み込んで配置する共通コンポーネント。
 * キャッシュされたシーンをそのまま使うと複数箇所で使い回した際に
 * 干渉するため、cloneして独立したインスタンスとして扱います。
 */
export function GltfModel({
  path,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
}: GltfModelProps) {
  const { scene } = useGLTF(path);
  const cloned = useMemo(() => {
    const c = SkeletonUtils.clone(scene) as Object3D;
    c.traverse((obj) => {
      // @ts-expect-error - isMesh exists on Mesh instances at runtime
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      }
    });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  return <primitive object={cloned} position={position} rotation={rotation} scale={scale} />;
}
