import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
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
  /** 遷移アニメーションの速度係数(1に近いほどゆっくり動く)。省略時は0.0025を使用 */
  transitionSpeedBase?: number;
  /** 注視点(target)専用の速度係数。省略時はtransitionSpeedBaseを使用。カメラの向き(画角)が戻る速度だけを個別に調整したい場合に指定 */
  targetTransitionSpeedBase?: number;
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
    camPos: new THREE.Vector3(7.42, 5.84, 8.82), // maxDistance(13)まで押し出した最大ズームアウト位置
    target: new THREE.Vector3(0, 1.0, -0.7),
    minDistance: 3.2,
    // 部屋全体(床・壁)が画面に収まる程度までズームアウトできるように余裕を持たせる
    maxDistance: 13,
    minPolarAngle: Math.PI * 0.18,
    maxPolarAngle: Math.PI * 0.49,
    minAzimuthAngle: -Math.PI * 0.5,
    maxAzimuthAngle: Math.PI * 0.5,
    transitionSpeedBase: 0.09,
    targetTransitionSpeedBase: 0.09,
  },
  // デスクの上から見下ろすような俯瞰アングル。
  // L字デスクの内側角(ユーザーが配置調整モードで決めた新レイアウト)を中心に再計算。
  desk: {
    camPos: new THREE.Vector3(1, 2.5, -1),
    target: new THREE.Vector3(2, 1, -2.35),
    minDistance: 1.3,
    maxDistance: 2.4,
    minPolarAngle: Math.PI * 0.04,
    maxPolarAngle: Math.PI * 0.36,
    minAzimuthAngle: -Math.PI * 0.35,
    maxAzimuthAngle: Math.PI * 0.35,
  },
};

/* ============ 縦長画面(スマホ等)向けのカメラ補正 ============ */
/**
 * overview: 縦長画面では、初期画面(最大ズームアウト)で部屋全体が画面内に収まる距離まで
 * カメラを自動で下げる。部屋全体の範囲(床・壁を含む箱)
 */
const ROOM_BOUNDS = new THREE.Box3(new THREE.Vector3(-3.15, -0.1, -3.15), new THREE.Vector3(3.1, 4.2, 3.1));
/** 部屋が画面の横幅(縦幅)の何割に収まるようにするか。小さいほど部屋が小さく映り、余白が増える */
const PORTRAIT_FIT_RATIO = 0.92;
/** App.tsx の camera fov と同じ値 */
const CAMERA_FOV = 42;
/** desk: 横縦比がこれより縦長になったら、カメラを後ろに下げてデスク全体を収める(大きいほど遠くなる) */
const PORTRAIT_REF_ASPECT_DESK = 1.25;
/** desk で下げる倍率の上限 */
const PORTRAIT_MAX_SCALE_DESK = 2.4;

/** カメラ位置を、注視点からの距離だけ k 倍に伸ばす(最大ズームインの距離はそのまま) */
function pushBack(view: ViewConfig, k: number): ViewConfig {
  if (k <= 1) return view;
  const offset = view.camPos.clone().sub(view.target).multiplyScalar(k);
  return {
    ...view,
    camPos: view.target.clone().add(offset),
    maxDistance: view.maxDistance * k,
  };
}

/** 現在の向きのまま、box全体が画面内(PORTRAIT_FIT_RATIO の範囲)に収まる最小のカメラ距離を求める */
function fitDistance(view: ViewConfig, aspect: number, box: THREE.Box3): number {
  const cam = new THREE.PerspectiveCamera(CAMERA_FOV, aspect, 0.1, 1000);
  const dir = view.camPos.clone().sub(view.target).normalize();
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(
    (i) =>
      new THREE.Vector3(
        i & 1 ? box.max.x : box.min.x,
        i & 2 ? box.max.y : box.min.y,
        i & 4 ? box.max.z : box.min.z
      )
  );
  const p = new THREE.Vector3();
  const fits = (d: number) => {
    cam.position.copy(view.target).addScaledVector(dir, d);
    cam.lookAt(view.target);
    cam.updateMatrixWorld();
    return corners.every((c) => {
      p.copy(c).project(cam);
      return p.z < 1 && Math.abs(p.x) <= PORTRAIT_FIT_RATIO && Math.abs(p.y) <= PORTRAIT_FIT_RATIO;
    });
  };
  // 距離を二分探索
  let lo = 1;
  let hi = 100;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** 横縦比に応じて補正した各ビューの設定を返す(横長のPC画面では元の値のまま) */
function buildViews(aspect: number): Record<ViewMode, ViewConfig> {
  let overview = VIEWS.overview;
  if (aspect < 1) {
    const baseDist = overview.camPos.distanceTo(overview.target);
    overview = pushBack(overview, fitDistance(overview, aspect, ROOM_BOUNDS) / baseDist);
  }
  const kDesk = Math.min(Math.max(PORTRAIT_REF_ASPECT_DESK / aspect, 1), PORTRAIT_MAX_SCALE_DESK);

  return {
    overview,
    desk: pushBack(VIEWS.desk, kDesk),
  };
}

function applyLimits(controls: OrbitControlsImpl, view: ViewConfig) {
  controls.minDistance = view.minDistance;
  controls.maxDistance = view.maxDistance;
  controls.minPolarAngle = view.minPolarAngle;
  controls.maxPolarAngle = view.maxPolarAngle;
  controls.minAzimuthAngle = view.minAzimuthAngle;
  controls.maxAzimuthAngle = view.maxAzimuthAngle;
}

/**
 * 部屋全体(overview) <-> デスク(desk) のカメラ演出を制御。
 * 遷移中はOrbitControlsの制限を一旦解除してカメラをアニメーションさせ、
 * 到着後に目的のビューの制限(ズーム範囲・見回せる範囲)を適用します。
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const viewMode = useSceneStore((s) => s.viewMode);
  const cameraResetToken = useSceneStore((s) => s.cameraResetToken);
  const setOverviewZoomT = useSceneStore((s) => s.setOverviewZoomT);
  const transitioning = useRef(true);
  const isFirstRender = useRef(true);

  // 画面の横縦比に合わせて補正したビュー設定(画面回転・リサイズで更新)
  const aspect = useThree((s) => s.size.width / Math.max(s.size.height, 1));
  const views = useMemo(() => buildViews(aspect), [aspect]);
  const viewsRef = useRef(views);
  useLayoutEffect(() => {
    viewsRef.current = views;
  }, [views]);

  // 初期位置をセット
  useEffect(() => {
    camera.position.copy(viewsRef.current.overview.camPos);
  }, [camera]);

  // 画面回転などで補正値が変わったら、遷移中でなければ操作範囲だけ更新する
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || transitioning.current) return;
    applyLimits(controls, views[useSceneStore.getState().viewMode]);
  }, [views]);

  useEffect(() => {
    transitioning.current = true;
    const controls = controlsRef.current;
    if (!controls) return;

    // 遷移開始直後は変な視点で固定されるのを防ぐため、一旦操作不可にしておく。
    // overviewへの遷移(←クリック)時だけ、一定時間後に操作を解禁する。
    controls.enabled = false;
    controls.minDistance = UNRESTRICTED.minDistance;
    controls.maxDistance = UNRESTRICTED.maxDistance;
    controls.minPolarAngle = UNRESTRICTED.minPolarAngle;
    controls.maxPolarAngle = UNRESTRICTED.maxPolarAngle;
    controls.minAzimuthAngle = UNRESTRICTED.minAzimuthAngle;
    controls.maxAzimuthAngle = UNRESTRICTED.maxAzimuthAngle;

    // 遷移中にユーザーが操作(ドラッグ/ホイール)を始めたら、目的地への強制追従を中断し、
    // そのままユーザー操作に委ねる(常に引き戻す処理を止める)
    const handleUserInteractionStart = () => {
      if (!transitioning.current) return;
      transitioning.current = false;
      applyLimits(controls, viewsRef.current[viewMode]);
    };
    controls.addEventListener("start", handleUserInteractionStart);

    // overviewへの遷移時のみ、約1秒後に操作を解禁する
    let enableTimer: ReturnType<typeof setTimeout> | undefined;
    if (viewMode === "overview") {
      enableTimer = setTimeout(() => {
        controls.enabled = true;
      }, 1000);
    }

    return () => {
      controls.removeEventListener("start", handleUserInteractionStart);
      if (enableTimer) clearTimeout(enableTimer);
    };
  }, [viewMode]);

  // リセットボタン専用: ゆるやかな遷移をせず、瞬時にoverview初期位置へスナップする
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const controls = controlsRef.current;
    const view = viewsRef.current.overview;
    camera.position.copy(view.camPos);
    if (controls) {
      controls.target.copy(view.target);
      transitioning.current = false;
      controls.enabled = true;
      applyLimits(controls, view);
      controls.update();
    }
  }, [cameraResetToken]);


  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const view = viewsRef.current[viewMode];

    if (transitioning.current) {
      const positionSpeedBase = view.transitionSpeedBase ?? 0.0025;
      const targetSpeedBase = view.targetTransitionSpeedBase ?? positionSpeedBase;
      const positionSpeed = 1 - Math.pow(positionSpeedBase, delta);
      const targetSpeed = 1 - Math.pow(targetSpeedBase, delta);
      camera.position.lerp(view.camPos, positionSpeed);
      controls.target.lerp(view.target, targetSpeed);

      const closeEnough =
        camera.position.distanceTo(view.camPos) < 0.02 &&
        controls.target.distanceTo(view.target) < 0.02;

      if (closeEnough) {
        camera.position.copy(view.camPos);
        controls.target.copy(view.target);
        transitioning.current = false;
        controls.enabled = true;
        applyLimits(controls, view);
      }
    }
    controls.update();

    // overviewモード中のみ、ズーム進行度(0〜1)を算出してストアに反映
   if (viewMode === "overview" && !transitioning.current) {
     const dist = camera.position.distanceTo(controls.target);
     const { minDistance, maxDistance } = viewsRef.current.overview;
     const t = THREE.MathUtils.clamp(
       (maxDistance - dist) / (maxDistance - minDistance),
       0,
       1
     );
     setOverviewZoomT(Math.round(t * 100) / 100);
   }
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
