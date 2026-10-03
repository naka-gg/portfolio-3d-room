import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ================= 調整用パラメータ ================= */
/** 点の数 */
const COUNT = 110;
/** この距離(ワールド単位)以内の点同士を線で結ぶ */
const LINK_DISTANCE = 3.5;
/** 線の最大の濃さ(0〜1) */
const LINE_ALPHA = 0.5;
/** 点の大きさ(px) */
const POINT_SIZE = 3.2;

/** 点が浮遊できる範囲(部屋の周囲に広く取る) */
const BOUNDS = {
  min: new THREE.Vector3(-10, -1.5, -11),
  max: new THREE.Vector3(10, 8.5, 4.5),
};

/**
 * 部屋の「立ち入り禁止ゾーン」(部屋の中心部)。
 * 実際の部屋(約6×6、高さ4.2)より一回り小さく取ってあり、
 * 壁際・床の縁・上部の外周だけ点が少し入り込めます。
 * 部屋内への被りを増やしたい場合はこの範囲を小さく、減らしたい場合は大きくしてください。
 */
const ROOM_CORE = { x: 2.0, z: 2.0, yMin: 0.6, yMax: 3.4 };
/** 立ち入り禁止ゾーンから押し出す力 */
const ROOM_PUSH = 3;

/** マウス/タッチへの反応範囲(画面上の角度。大きいほど広い) */
const POINTER_ANGLE = 0.1;
/** マウス/タッチに押しのけられる強さ */
const POINTER_FORCE = 6;
/** 押しのけられた勢いの減衰の速さ */
const KICK_DAMPING = 2;
/* ==================================================== */

function isInsideCore(x: number, y: number, z: number) {
  return (
    Math.abs(x) < ROOM_CORE.x &&
    Math.abs(z) < ROOM_CORE.z &&
    y > ROOM_CORE.yMin &&
    y < ROOM_CORE.yMax
  );
}

/** 点を丸く見せるための小さなテクスチャ(外部画像は不要) */
function createCircleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(255,255,255,0.9)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 3D空間に浮遊する星座風の点と線。
 * 部屋の周囲(背景側)をメインに散らばり、一部が部屋の外周にも被ります。
 */
export function Constellation() {
  const data = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    const kick = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      let x = 0, y = 0, z = 0;
      do {
        x = THREE.MathUtils.randFloat(BOUNDS.min.x, BOUNDS.max.x);
        y = THREE.MathUtils.randFloat(BOUNDS.min.y, BOUNDS.max.y);
        z = THREE.MathUtils.randFloat(BOUNDS.min.z, BOUNDS.max.z);
      } while (isInsideCore(x, y, z));
      pos.set([x, y, z], i * 3);

      const speed = THREE.MathUtils.randFloat(0.15, 0.4);
      const dir = new THREE.Vector3().randomDirection();
      vel.set([dir.x * speed, dir.y * speed, dir.z * speed], i * 3);
    }

    // 点
    const posAttr = new THREE.BufferAttribute(pos, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const pointGeom = new THREE.BufferGeometry();
    pointGeom.setAttribute("position", posAttr);
    const pointMat = new THREE.PointsMaterial({
      color: "#ffffff",
      size: POINT_SIZE,
      sizeAttenuation: false,
      map: createCircleTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      alphaTest: 0.01,
    });

    // 線(最大で全点の組み合わせ分を確保し、毎フレーム使う分だけ描画)
    const maxSegments = (COUNT * (COUNT - 1)) / 2;
    const linePos = new Float32Array(maxSegments * 2 * 3);
    const lineCol = new Float32Array(maxSegments * 2 * 4); // RGBA(距離で透明度を変える)
    const linePosAttr = new THREE.BufferAttribute(linePos, 3);
    const lineColAttr = new THREE.BufferAttribute(lineCol, 4);
    linePosAttr.setUsage(THREE.DynamicDrawUsage);
    lineColAttr.setUsage(THREE.DynamicDrawUsage);
    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute("position", linePosAttr);
    lineGeom.setAttribute("color", lineColAttr);
    lineGeom.setDrawRange(0, 0);
    const lineMat = new THREE.LineBasicMaterial({
      color: "#ffffff",
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    });

    return {
      pos, vel, kick,
      posAttr, pointGeom, pointMat,
      linePos, lineCol, linePosAttr, lineColAttr, lineGeom, lineMat,
      raycaster: new THREE.Raycaster(),
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { pos, vel, kick, raycaster } = data;

    // カーソル位置から奥へ伸びる視線(ray)
    raycaster.setFromCamera(state.pointer, state.camera);
    const { origin, direction } = raycaster.ray;
    const ox = origin.x, oy = origin.y, oz = origin.z;
    const dx = direction.x, dy = direction.y, dz = direction.z;

    const damp = Math.exp(-KICK_DAMPING * dt);

    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      let x = pos[k], y = pos[k + 1], z = pos[k + 2];

      // --- マウス/タッチ: 視線の近くにある点を押しのける ---
      const vx = x - ox, vy = y - oy, vz = z - oz;
      const t = vx * dx + vy * dy + vz * dz; // カメラからの奥行き
      if (t > 0.5) {
        const px = vx - dx * t, py = vy - dy * t, pz = vz - dz * t;
        const dist = Math.sqrt(px * px + py * py + pz * pz);
        const ang = dist / t; // 画面上での近さ(角度)
        if (ang < POINTER_ANGLE && dist > 1e-4) {
          const f = ((1 - ang / POINTER_ANGLE) * POINTER_FORCE * (t / 10) * dt) / dist;
          kick[k] += px * f;
          kick[k + 1] += py * f;
          kick[k + 2] += pz * f;
        }
      }

      // --- 部屋の中心部に入ったら、最も近い面から外へ押し出す ---
      if (isInsideCore(x, y, z)) {
        const ex = ROOM_CORE.x - Math.abs(x);
        const ez = ROOM_CORE.z - Math.abs(z);
        const eb = y - ROOM_CORE.yMin;
        const et = ROOM_CORE.yMax - y;
        const m = Math.min(ex, ez, eb, et);
        const a = ROOM_PUSH * dt;
        if (m === ex) kick[k] += Math.sign(x || 1) * a;
        else if (m === ez) kick[k + 2] += Math.sign(z || 1) * a;
        else if (m === eb) kick[k + 1] -= a;
        else kick[k + 1] += a;
      }

      // --- 移動 ---
      kick[k] *= damp;
      kick[k + 1] *= damp;
      kick[k + 2] *= damp;
      x += (vel[k] + kick[k]) * dt;
      y += (vel[k + 1] + kick[k + 1]) * dt;
      z += (vel[k + 2] + kick[k + 2]) * dt;

      // --- 範囲の端で跳ね返る ---
      if (x < BOUNDS.min.x) { x = BOUNDS.min.x; vel[k] = Math.abs(vel[k]); }
      else if (x > BOUNDS.max.x) { x = BOUNDS.max.x; vel[k] = -Math.abs(vel[k]); }
      if (y < BOUNDS.min.y) { y = BOUNDS.min.y; vel[k + 1] = Math.abs(vel[k + 1]); }
      else if (y > BOUNDS.max.y) { y = BOUNDS.max.y; vel[k + 1] = -Math.abs(vel[k + 1]); }
      if (z < BOUNDS.min.z) { z = BOUNDS.min.z; vel[k + 2] = Math.abs(vel[k + 2]); }
      else if (z > BOUNDS.max.z) { z = BOUNDS.max.z; vel[k + 2] = -Math.abs(vel[k + 2]); }

      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    }
    data.posAttr.needsUpdate = true;

    // --- 近い点同士を線で結ぶ(遠いほど薄く) ---
    const { linePos, lineCol } = data;
    const limit2 = LINK_DISTANCE * LINK_DISTANCE;
    let n = 0;
    for (let i = 0; i < COUNT; i++) {
      const a = i * 3;
      for (let j = i + 1; j < COUNT; j++) {
        const b = j * 3;
        const ddx = pos[a] - pos[b];
        const ddy = pos[a + 1] - pos[b + 1];
        const ddz = pos[a + 2] - pos[b + 2];
        const d2 = ddx * ddx + ddy * ddy + ddz * ddz;
        if (d2 >= limit2) continue;

        const alpha = (1 - Math.sqrt(d2) / LINK_DISTANCE) * LINE_ALPHA;
        const p = n * 6;
        linePos[p] = pos[a]; linePos[p + 1] = pos[a + 1]; linePos[p + 2] = pos[a + 2];
        linePos[p + 3] = pos[b]; linePos[p + 4] = pos[b + 1]; linePos[p + 5] = pos[b + 2];
        const c = n * 8;
        lineCol[c] = 1; lineCol[c + 1] = 1; lineCol[c + 2] = 1; lineCol[c + 3] = alpha;
        lineCol[c + 4] = 1; lineCol[c + 5] = 1; lineCol[c + 6] = 1; lineCol[c + 7] = alpha;
        n++;
      }
    }
    data.lineGeom.setDrawRange(0, n * 2);
    data.linePosAttr.needsUpdate = true;
    data.lineColAttr.needsUpdate = true;
  });

  return (
    <>
      <points geometry={data.pointGeom} material={data.pointMat} frustumCulled={false} />
      <lineSegments geometry={data.lineGeom} material={data.lineMat} frustumCulled={false} />
    </>
  );
}