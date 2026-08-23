import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useSceneStore, type ViewMode } from "../store/useSceneStore";

interface ViewConfig {
  camPos: THREE.Vector3;
  target: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
}

const VIEWS: Record<ViewMode, ViewConfig> = {
  overview: {
    camPos: new THREE.Vector3(3.9, 3.3, 4.4),
    target: new THREE.Vector3(-0.1, 0.9, -0.9),
    minDistance: 3.6,
    maxDistance: 7,
    minPolarAngle: Math.PI * 0.25,
    maxPolarAngle: Math.PI * 0.48,
    minAzimuthAngle: -Math.PI * 0.28,
    maxAzimuthAngle: Math.PI * 0.35,
  },
  // デスクの上から見下ろすような俯瞰アングル
  desk: {
    camPos: new THREE.Vector3(0.4, 2.55, -1.0),
    target: new THREE.Vector3(0.4, 0.92, -1.7),
    minDistance: 1.2,
    maxDistance: 2.1,
    minPolarAngle: Math.PI * 0.04,
    maxPolarAngle: Math.PI * 0.34,
    minAzimuthAngle: -Math.PI * 0.32,
    maxAzimuthAngle: Math.PI * 0.32,
  },
};

/**
 * 部屋全体(overview) <-> デスク(desk) のカメラ演出を制御。
 * 遷移中はOrbitControlsを無効化して自動でカメラをアニメーションさせ、
 * 到着後はマウスドラッグでの視点操作(範囲は各モードで制限)を再度有効にします。
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const viewMode = useSceneStore((s) => s.viewMode);
  const transitioning = useRef(true);

  // 初期位置をセット
  useEffect(() => {
    camera.position.copy(VIEWS.overview.camPos);
  }, [camera]);

  useEffect(() => {
    transitioning.current = true;
    if (controlsRef.current) controlsRef.current.enabled = false;
  }, [viewMode]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const view = VIEWS[viewMode];

    if (transitioning.current) {
      const speed = 1 - Math.pow(0.0025, delta);
      camera.position.lerp(view.camPos, speed);
      controls.target.lerp(view.target, speed);

      const closeEnough =
        camera.position.distanceTo(view.camPos) < 0.02 &&
        controls.target.distanceTo(view.target) < 0.02;

      if (closeEnough) {
        camera.position.copy(view.camPos);
        controls.target.copy(view.target);
        transitioning.current = false;
        controls.enabled = true;
        controls.minDistance = view.minDistance;
        controls.maxDistance = view.maxDistance;
        controls.minPolarAngle = view.minPolarAngle;
        controls.maxPolarAngle = view.maxPolarAngle;
        controls.minAzimuthAngle = view.minAzimuthAngle;
        controls.maxAzimuthAngle = view.maxAzimuthAngle;
      }
    }
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.5}
      zoomSpeed={0.6}
    />
  );
}