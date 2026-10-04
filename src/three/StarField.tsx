import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ================= 調整用パラメータ ================= */
/** 星の数 */
const STAR_COUNT = 5000;
/** 星が分布する球殻の半径(部屋の中心からの距離) */
const STAR_RADIUS_MIN = 40;
const STAR_RADIUS_MAX = 90;
/** 星座の数 */
const CONSTELLATION_COUNT = 9;
/** 星座の線の濃さ(0〜1) */
const LINE_ALPHA = 0.4;
/** 星空全体の自転の速さ(rad/秒)。0にすると止まります */
const SPIN_SPEED = 0.004;
/** カーソルに合わせて傾く量 */
const POINTER_TILT = 0.05;
/* ==================================================== */

/** 星座を配置してよい範囲(部屋の背景側に広く取る) */
const CONSTELLATION_BOUNDS = {
  min: new THREE.Vector3(-24, -6, -36),
  max: new THREE.Vector3(24, 18, 6),
};
/** 星座を置かない範囲(部屋の周辺) */
const ROOM_KEEP_OUT = { x: 5, z: 5, yMin: -1, yMax: 6 };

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
    float soft = pow(smoothstep(0.5, 0.0, d), 1.6);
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

function isInsideKeepOut(p: THREE.Vector3) {
  return (
    Math.abs(p.x) < ROOM_KEEP_OUT.x &&
    Math.abs(p.z) < ROOM_KEEP_OUT.z &&
    p.y > ROOM_KEEP_OUT.yMin &&
    p.y < ROOM_KEEP_OUT.yMax
  );
}

/**
 * 星空(大量の点の星) + 少数の小さな星座(線で結んだ星)。
 * 部屋を中心に、宇宙空間に浮かんでいるような見た目にします。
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
      const big = Math.random() < 0.08;
      stars.sizes[i] = big ? THREE.MathUtils.randFloat(4, 7) : THREE.MathUtils.randFloat(1, 2.4);
      stars.brights[i] = big ? 1 : THREE.MathUtils.randFloat(0.25, 0.9);
      stars.phases[i] = Math.random() * Math.PI * 2;
      randomStarColor(stars.colors, i);
    }

    // ---------- 星座(少数) ----------
    const nodePositions: number[] = [];
    const linePositions: number[] = [];
    const center = new THREE.Vector3();

    for (let c = 0; c < CONSTELLATION_COUNT; c++) {
      do {
        center.set(
          THREE.MathUtils.randFloat(CONSTELLATION_BOUNDS.min.x, CONSTELLATION_BOUNDS.max.x),
          THREE.MathUtils.randFloat(CONSTELLATION_BOUNDS.min.y, CONSTELLATION_BOUNDS.max.y),
          THREE.MathUtils.randFloat(CONSTELLATION_BOUNDS.min.z, CONSTELLATION_BOUNDS.max.z)
        );
      } while (isInsideKeepOut(center));

      // 遠くにある星座ほど少し大きくして、画面上の見た目の大きさをそろえる
      const scale = Math.max(1, center.length() / 15);
      const nodeCount = THREE.MathUtils.randInt(5, 8);
      const nodes: THREE.Vector3[] = [center.clone()];

      for (let n = 1; n < nodeCount; n++) {
        const parent = nodes[THREE.MathUtils.randInt(0, nodes.length - 1)];
        const next = parent
          .clone()
          .add(new THREE.Vector3().randomDirection().multiplyScalar(THREE.MathUtils.randFloat(1.0, 2.2) * scale));
        nodes.push(next);
        linePositions.push(parent.x, parent.y, parent.z, next.x, next.y, next.z);

        // たまに別の星ともつないで、枝分かれだけでなく輪っかも作る
        if (nodes.length > 3 && Math.random() < 0.3) {
          const other = nodes[THREE.MathUtils.randInt(0, nodes.length - 2)];
          if (other !== parent) linePositions.push(other.x, other.y, other.z, next.x, next.y, next.z);
        }
      }
      nodes.forEach((p) => nodePositions.push(p.x, p.y, p.z));
    }

    const nodeCount = nodePositions.length / 3;
    const nodes: PointData = {
      positions: new Float32Array(nodePositions),
      sizes: new Float32Array(nodeCount).map(() => THREE.MathUtils.randFloat(4, 6)),
      brights: new Float32Array(nodeCount).fill(1),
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

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    data.material.uniforms.uTime.value = state.clock.elapsedTime;
    data.material.uniforms.uPixelRatio.value = gl.getPixelRatio();

    // 星空全体を、ゆっくり自転 + カーソル方向にわずかに傾ける
    const g = groupRef.current;
    if (!g) return;
    const targetY = state.clock.elapsedTime * SPIN_SPEED + state.pointer.x * POINTER_TILT;
    const targetX = -state.pointer.y * POINTER_TILT;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 2, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 2, dt);
  });

  return (
    <group ref={groupRef}>
      <points geometry={data.starGeom} material={data.material} frustumCulled={false} />
      <points geometry={data.nodeGeom} material={data.material} frustumCulled={false} />
      <lineSegments geometry={data.lineGeom} material={data.lineMat} frustumCulled={false} />
    </group>
  );
}