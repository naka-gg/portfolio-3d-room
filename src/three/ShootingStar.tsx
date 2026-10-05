import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // 尾(左)は暗く、先頭(右)は明るく
    float along = pow(vUv.x, 3.0);
    // 中心線から離れるほど薄く
    float across = 1.0 - smoothstep(0.0, 1.0, abs(vUv.y - 0.5) * 2.0);
    gl_FragColor = vec4(1.0, 0.97, 0.9, along * across * uOpacity);
  }
`;

interface ShootingStarProps {
  /** 読み込み後、最初に流れるまでの秒数 */
  firstDelay: number;
  /** 出現間隔(秒)。この範囲でランダムに決まる */
  interval: [number, number];
  /** カメラからの距離(遠いほど遠方に見える) */
  depth: number;
  /** 流れる距離 / 尾を含めた長さ / 太さ(いずれも「画面の高さ」を1とした割合) */
  travel: number;
  length: number;
  width: number;
  /** 流れる時間(秒) */
  duration: number;
}

/** 画面内のランダムな位置に、ランダムな向きで流れる流れ星(3D空間内) */
function ShootingStar({ firstDelay, interval, depth, travel, length, width, duration }: ShootingStarProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const { material, sim } = useMemo(
    () => ({
      material: new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 } },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
      sim: {
        active: false,
        nextAt: firstDelay,
        startAt: 0,
        travelWorld: 0,
        from: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        tmp: new THREE.Vector3(),
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const now = state.clock.elapsedTime;

    if (!sim.active) {
      if (now < sim.nextAt) return;

      // 現在の視点の画面内のランダムな位置(やや上寄り)から、指定の距離へ向けて出現させる
      const cam = state.camera as THREE.PerspectiveCamera;
      const nx = THREE.MathUtils.randFloat(-0.9, 0.9);
      const ny = THREE.MathUtils.randFloat(-0.2, 0.9);
      sim.tmp.set(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
      sim.from.copy(cam.position).addScaledVector(sim.tmp, depth);

      // その距離での「画面の高さ」を基準に、大きさを決める
      const screenHeight = 2 * depth * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      mesh.scale.set(length * screenHeight, width * screenHeight, 1);
      sim.travelWorld = travel * screenHeight;

      // 板をカメラの方へ向け、画面上でランダムな向きに回す(向きはこの回転で決まる)
      mesh.quaternion.copy(cam.quaternion);
      mesh.rotateZ(THREE.MathUtils.randFloat(0, Math.PI * 2));
      sim.dir.set(1, 0, 0).applyQuaternion(mesh.quaternion);

      sim.active = true;
      sim.startAt = now;
      mesh.visible = true;
    }

    const t = (now - sim.startAt) / duration;
    if (t >= 1) {
      sim.active = false;
      sim.nextAt = now + THREE.MathUtils.randFloat(interval[0], interval[1]);
      mesh.visible = false;
      return;
    }

    mesh.position.copy(sim.from).addScaledVector(sim.dir, (t - 0.5) * sim.travelWorld);
    // 出始めと消え際は薄く
    material.uniforms.uOpacity.value = Math.sin(Math.PI * t);
  });

  return (
    <mesh ref={meshRef} material={material} visible={false} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/** 流れ星B: 中間の距離(部屋の奥)。中くらいの長さで、約20秒に1回 */
export function ShootingStarB() {
  return (
    <ShootingStar
      firstDelay={4}
      interval={[17, 23]}
      depth={30}
      travel={1.0}
      length={0.26}
      width={0.005}
      duration={1.1}
    />
  );
}

/** 流れ星C: 遠方。短めで、約1分に1回(従来と同じ) */
export function ShootingStarC() {
  return (
    <ShootingStar
      firstDelay={12}
      interval={[50, 70]}
      depth={70}
      travel={0.48}
      length={0.17}
      width={0.004}
      duration={0.9}
    />
  );
}