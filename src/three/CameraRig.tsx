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
/** overview: 画面の横縦比(幅÷高さ)がこれより縦長になったら、カメラを後ろに下げて部屋の横幅を収める */
const PORTRAIT_REF_ASPECT = 0.85;
/** overview で下げる倍率の上限 */
const PORTRAIT_MAX_SCALE_OVERVIEW = 1.8;
/** desk: 横縦比がこれより縦長になったら、カメラを後ろに下げてデスク全体を収める(大きいほど遠くなる) */
const PORTRAIT_REF_ASPECT_DESK = 1.25;
/** desk で下げる倍率の上限 */
const PORTRAIT_MAX_SCALE_DESK = 2.4;
/**
 * 縦長画面のoverviewで、画面の左右中央に来るようにする点(部屋の奥の角)。
 * 奥の2枚の壁(x=-3.05 / z=-3.05)の内側の角。
 */
const PORTRAIT_CENTER_POINT = new THREE.Vector3(-2.98, 2, -2.98);

const WORLD_UP = new THREE.Vector3(0, 1, 0);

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

/**
 * カメラと注視点を一緒に水平方向へずらし、point が画面の左右中央に来るようにする。
 * (カメラの右方向成分だけを打ち消すので、見下ろす角度や距離は変わらない)
 */
function centerHorizontallyOn(view: ViewConfig, point: THREE.Vector3): ViewConfig {
  const forward = view.target.clone().sub(view.camPos);
  const right = new THREE.Vector3().crossVectors(forward, WORLD_UP).normalize();
  const shift = right.multiplyScalar(point.clone().sub(view.target).dot(right));
  return {
    ...view,
    camPos: view.camPos.clone().add(shift),
    target: view.target.clone().add(shift),
  };
}

/** 横縦比に応じて補正した各ビューの設定を返す(横長のPC画面では元の値のまま) */
function buildViews(aspect: number): Record<ViewMode, ViewConfig> {
  const isPortrait = aspect < 1;
  const kOverview = Math.min(Math.max(PORTRAIT_REF_ASPECT / aspect, 1), PORTRAIT_MAX_SCALE_OVERVIEW);
  const kDesk = Math.min(Math.max(PORTRAIT_REF_ASPECT_DESK / aspect, 1), PORTRAIT_MAX_SCALE_DESK);

  let overview = pushBack(VIEWS.overview, kOverview);
  if (isPortrait) overview = centerHorizontallyOn(overview, PORTRAIT_CENTER_POINT);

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
