import { useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSceneStore } from "../store/useSceneStore";

interface InteractiveProps {
  id: string;
  onSelect: () => void;
  position?: [number, number, number];
  /** モデルのpivotが視覚的な中心からズレている場合に、リングだけをその分ずらすためのオフセット */
  ringOffset?: [number, number, number];
  ringRadius?: number;
  hoverScale?: number;
  children: ReactNode;
}

/**
 * クリック可能な3Dオブジェクトの共通ラッパー。
 * - ホバー時にわずかに拡大 + カーソルをpointerに
 * - 足元に光るリングを表示してクリック可能であることを示す(かわいい系のシグネチャ演出)
 */
export function Interactive({
  id,
  onSelect,
  position = [0, 0, 0],
  ringOffset = [0, 0, 0],
  ringRadius = 0.35,
  hoverScale = 1.08,
  children,
}: InteractiveProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const hoveredId = useSceneStore((s) => s.hoveredId);
  const setHovered_ = useSceneStore((s) => s.setHovered);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      const targetScale = hovered ? hoverScale : 1;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        delta * 8
      );
    }
    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = hovered ? 0.55 : 0;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, delta * 8);
      ringRef.current.rotation.z += delta * 0.6;
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        // タッチ操作ではホバー解除(pointerout)が来ず拡大表示が残るため、ホバー演出はマウス等のみ
        if (e.nativeEvent.pointerType === "touch") return;
        setHovered(true);
        setHovered_(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        if (hoveredId === id) setHovered_(null);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[ringOffset[0], 0.01 + ringOffset[1], ringOffset[2]]}
      >
        <ringGeometry args={[ringRadius * 0.7, ringRadius, 32]} />
        <meshBasicMaterial color="#ff8c69" transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={groupRef}>{children}</group>
    </group>
  );
}
