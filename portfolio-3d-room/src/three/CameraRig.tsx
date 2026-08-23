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

// 遷移アニメーション中は、この「制限なし」の値を使う。
// (遷移前のビューの狭い制限が残ったままだと、OrbitControls.update()が
//  毎フレーム古い制限でカメラ位置をクランプしてしまい、
//  移動先に到達できず操作不能になるバグの原因だったため)
const UNRESTRICTED = {
  minDistance: 0.01,
  maxDistance: 1000,
  minPolarAngle: 0,
  maxPolarAngle: Math.PI,
  minAzimuthAngle: -Infinity,
  maxAzimuthAngle: Infinity,
};

const VIEWS: Record<ViewMode, ViewConfig> = {
  overview: {
    camPos: new THREE.Vector3(4.6, 4.0, 5.2),
    target: new THREE.Vector3(0, 1.0, -0.7),
    minDistance: 3.2,
    // 部屋全体(床・壁)が画面に収まる程度までズームアウトできるように余裕を持たせる
    maxDistance: 13,
    minPolarAngle: Math.PI * 0.18,
    maxPolarAngle: Math.PI * 0.49,
    minAzimuthAngle: -Math.PI * 0.5,
    maxAzimuthAngle: Math.PI * 0.5,
  },
  // デスクの上から見下ろすような俯瞰アングル。デスクをL字型に変更したため
  // ターゲット/カメラ位置もそれに合わせて調整。
  desk: {
    camPos: new THREE.Vector3(1.05, 2.75, -1.85),
    target: new THREE.Vector3(1.05, 0.95, -2.68),
    minDistance: 1.3,
    maxDistance: 2.4,
    minPolarAngle: Math.PI * 0.04,
    maxPolarAngle: Math.PI * 0.36,
    minAzimuthAngle: -Math.PI * 0.35,
    maxAzimuthAngle: Math.PI * 0.35,
  },
};

/**
 * 部屋全体(overview) <-> デスク(desk) のカメラ演出を制御。
 * 遷移中はOrbitControlsの制限を一旦解除してカメラをアニメーションさせ、
 * 到着後に目的のビューの制限(ズーム範囲・見回せる範囲)を適用します。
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
    const controls = controlsRef.current;
    if (controls) {
      // 遷移中は前のビューの制限に引っ張られないよう、制限を一旦解除する
      controls.enabled = false;
      controls.minDistance = UNRESTRICTED.minDistance;
      controls.maxDistance = UNRESTRICTED.maxDistance;
      controls.minPolarAngle = UNRESTRICTED.minPolarAngle;
      controls.maxPolarAngle = UNRESTRICTED.maxPolarAngle;
      controls.minAzimuthAngle = UNRESTRICTED.minAzimuthAngle;
      controls.maxAzimuthAngle = UNRESTRICTED.maxAzimuthAngle;
    }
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
