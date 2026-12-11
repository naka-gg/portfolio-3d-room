import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ================= 調整用パラメータ ================= */
/** 星の数 */
const STAR_COUNT = 10000;
/** 星が分布する球殻の半径(部屋の中心からの距離) */
const STAR_RADIUS_MIN = 40;
const STAR_RADIUS_MAX = 90;
/** 星空全体の自転の速さ(rad/秒)。0にすると止まります */
const SPIN_SPEED = 0.004;

/** 星座の線の濃さ(0〜1) */
const LINE_ALPHA = 0.3;
/** 星座の星の大きさ(px) */
const NODE_SIZE: [number, number] = [4, 6];
/** 星座1つの大きさ(1 = 画面の高さの半分) */
const CONSTELLATION_SIZE = 0.12;
/** 星座までのカメラからの距離(星の分布と同じ「遠方」の距離帯) */
const CONSTELLATION_DEPTH = 75;

/** 初期視点(CameraRig.tsx の VIEWS.overview と同じ値)。星座の初期位置はこの視点の画面を基準に決める */
const VIEW_CAMERA = new THREE.Vector3(7.42, 5.84, 8.82);
const VIEW_TARGET = new THREE.Vector3(0, 1.0, -0.7);
/** App.tsx の camera fov と同じ値 */
const CAMERA_FOV_Y = 42;
/** 想定する画面の横縦比 */
const SCREEN_ASPECT = 2.2;
/* ==================================================== */

const VIEW_FORWARD = VIEW_TARGET.clone().sub(VIEW_CAMERA).normalize();
const VIEW_RIGHT = new THREE.Vector3().crossVectors(VIEW_FORWARD, new THREE.Vector3(0, 1, 0)).normalize();
const VIEW_UP = new THREE.Vector3().crossVectors(VIEW_RIGHT, VIEW_FORWARD);

/**
 * 星座の定義(3つ)。
 * at    : 初期画面上の中心位置(-1〜1)。x: 左-1〜右+1 / y: 下-1〜上+1
 * stars : 星の位置(中心からの相対。1 = CONSTELLATION_SIZE)
 * links : 線で結ぶ星の組(starsのインデックス)
 * 向きは、読み込みのたびに完全ランダムに回転します。
 */
interface ConstellationDef {
  at: [number, number];
  stars: [number, number][];
  links: [number, number][];
}

const CONSTELLATIONS: ConstellationDef[] = [
  {
    // ロゴ「My Room」の斜め左下: W字型
    at: [-0.96, 0.08],
    stars: [[-1, 0.3], [-0.5, -0.4], [0, 0.2], [0.5, -0.5], [1, 0.4]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    // 右上: ひしゃく型
    at: [0.55, 0.68],
    stars: [[-1.1, 0.45], [-0.65, 0.3], [-0.2, 0.2], [0.2, 0.05], [0.25, -0.5], [0.9, -0.45], [0.95, 0.1]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    // 右下のボタン群の後ろ: 凧型
    at: [0.84, -0.85],
    stars: [[0, 0.9], [-0.5, 0.2], [0.5, 0.2], [0, -0.2], [-0.3, -0.9], [0.35, -0.85]],
    links: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]],
  },
];

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aBright;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying float vBright;
  varying float vPhase;
  varying vec3 vColor;
  void main() {
    vBright = aBright;
    vPhase = aPhase;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying float vBright;
  varying float vPhase;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float soft = pow(1.0 - smoothstep(0.0, 0.5, d), 1.6);
    float twinkle = 0.8 + 0.2 * sin(uTime * 1.5 + vPhase);
    gl_FragColor = vec4(vColor, soft * vBright * twinkle);
  }
`;

interface PointData {
  positions: Float32Array;
  sizes: Float32Array;
  brights: Float32Array;
  phases: Float32Array;
  colors: Float32Array;
}

function makePointGeometry(d: PointData): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(d.positions, 3));
  g.setAttribute("aSize", new THREE.BufferAttribute(d.sizes, 1));
  g.setAttribute("aBright", new THREE.BufferAttribute(d.brights, 1));
  g.setAttribute("aPhase", new THREE.BufferAttribute(d.phases, 1));
  g.setAttribute("aColor", new THREE.BufferAttribute(d.colors, 3));
  return g;
}

/** 星ごとの色味(ほぼ白。わずかに青白い/暖色の星を混ぜる) */
function randomStarColor(out: Float32Array, index: number) {
  const r = Math.random();
  const c = r < 0.2 ? [0.78, 0.86, 1.0] : r < 0.35 ? [1.0, 0.92, 0.8] : [1.0, 1.0, 1.0];
  out.set(c, index * 3);
}

/**
 * 星空(大量の点の星) + 3つの小さな星座。
 * 星も星座も同じグループに入れ、ゆっくり自転させる。
 */
export function StarField() {
  const gl = useThree((s) => s.gl);
  const groupRef = useRef<THREE.Group>(null);

  const data = useMemo(() => {
    // ---------- 星(メイン) ----------
    const stars: PointData = {
      positions: new Float32Array(STAR_COUNT * 3),
      sizes: new Float32Array(STAR_COUNT),
      brights: new Float32Array(STAR_COUNT),
      phases: new Float32Array(STAR_COUNT),
      colors: new Float32Array(STAR_COUNT * 3),
    };
    const dir = new THREE.Vector3();
    for (let i = 0; i < STAR_COUNT; i++) {
      dir.randomDirection().multiplyScalar(THREE.MathUtils.randFloat(STAR_RADIUS_MIN, STAR_RADIUS_MAX));
      stars.positions.set([dir.x, dir.y, dir.z], i * 3);

      // 大半は小さく暗い星、ごく少数だけ大きく明るい星
      // 意図的: 星空は読み込みのたびにランダムでよい。useMemo 内なので再描画では変わらない
      // oxlint-disable-next-line react/purity
      const big = Math.random() < 0.03;
      stars.sizes[i] = big ? THREE.MathUtils.randFloat(4, 7) : THREE.MathUtils.randFloat(1, 2.4);
      stars.brights[i] = big ? 1 : THREE.MathUtils.randFloat(0.25, 0.9);
      // oxlint-disable-next-line react/purity
      stars.phases[i] = Math.random() * Math.PI * 2;
      randomStarColor(stars.colors, i);
    }

    // ---------- 星座(3つ) ----------
    // 初期視点の画面上の位置(-1〜1)を、奥行き CONSTELLATION_DEPTH の「ワールド座標」に換算して固定する。
    const tanY = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_Y / 2));
    const tanX = tanY * SCREEN_ASPECT;
    const nodePositions: number[] = [];
    const linePositions: number[] = [];

    CONSTELLATIONS.forEach((c) => {
      // 向きは読み込みのたびにランダム(画面上で 0〜360° 回転。逆さまになることもある)
      // 意図的: 上と同じ理由（useMemo 内のランダム）
      // oxlint-disable-next-line react/purity
      const angle = Math.random() * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const points = c.stars.map(([sx, sy]) => {
        const rx = sx * cos - sy * sin;
        const ry = sx * sin + sy * cos;
        const nx = c.at[0] + (rx * CONSTELLATION_SIZE) / SCREEN_ASPECT;
        const ny = c.at[1] + ry * CONSTELLATION_SIZE;
        return new THREE.Vector3()
          .copy(VIEW_CAMERA)
          .addScaledVector(VIEW_FORWARD, CONSTELLATION_DEPTH)
          .addScaledVector(VIEW_RIGHT, nx * tanX * CONSTELLATION_DEPTH)
          .addScaledVector(VIEW_UP, ny * tanY * CONSTELLATION_DEPTH);
      });
      points.forEach((p) => nodePositions.push(p.x, p.y, p.z));
      c.links.forEach(([a, b]) => {
        linePositions.push(points[a].x, points[a].y, points[a].z, points[b].x, points[b].y, points[b].z);
      });
    });

    const nodeCount = nodePositions.length / 3;
    const nodes: PointData = {
      positions: new Float32Array(nodePositions),
      sizes: new Float32Array(nodeCount).map(() => THREE.MathUtils.randFloat(NODE_SIZE[0], NODE_SIZE[1])),
      brights: new Float32Array(nodeCount).fill(1),
      // 意図的: 上と同じ理由（useMemo 内のランダム）
      // oxlint-disable-next-line react/purity
      phases: new Float32Array(nodeCount).map(() => Math.random() * Math.PI * 2),
      colors: new Float32Array(nodeCount * 3).fill(1),
    };

    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linePositions), 3));

    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lineMat = new THREE.LineBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: LINE_ALPHA,
      depthWrite: false,
    });

    return {
      starGeom: makePointGeometry(stars),
      nodeGeom: makePointGeometry(nodes),
      lineGeom,
      material,
      lineMat,
    };
  }, []);

  useFrame((state) => {
    const { clock } = state;
    // 意図的: R3F では useFrame の中でシェーダーの値（時間など）を毎フレーム書き換えるのが一般的
    // oxlint-disable-next-line react/immutability
    data.material.uniforms.uTime.value = clock.elapsedTime;
    data.material.uniforms.uPixelRatio.value = gl.getPixelRatio();

    // 星も星座も、同じグループごとゆっくり自転
    const group = groupRef.current;
    if (group) group.rotation.y = clock.elapsedTime * SPIN_SPEED;
  });

  return (
    <group ref={groupRef}>
      <points geometry={data.starGeom} material={data.material} frustumCulled={false} />
      <points geometry={data.nodeGeom} material={data.material} frustumCulled={false} />
      <lineSegments geometry={data.lineGeom} material={data.lineMat} frustumCulled={false} />
    </group>
  );
}