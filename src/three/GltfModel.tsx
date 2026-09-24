import { useEffect, useMemo, useState } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import * as THREE from "three";
import { useSceneStore } from "../store/useSceneStore";
import { MATERIAL_THEME } from "../data/materialTheme";

export interface NightGlowConfig {
  /** 発光させたいマテリアル名の一覧(モデル内のマテリアル名と一致させる) */
  materialNames: string[];
  color?: string;
  intensity?: number;
  /**
   * 対象マテリアルの中でも特定パーツ(例: スクリーン部分)だけを光らせたい場合、
   * その部分を白、それ以外を黒で塗った白黒マスク画像のパスを指定します。
   * (対象メッシュのUVに対応する画像。白い部分だけがemissiveの影響を受けます)
   * 指定しない場合はマテリアル全体が発光します。
   */
  emissiveMapPath?: string;
}

interface GltfModelProps {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  /** 指定したマテリアル名の色を常時変更する(例: {carpet: "#ff9a76"}) */
  recolor?: Record<string, string>;
  /** 夜間のみ、指定したマテリアル名のパーツを発光させる */
  nightGlow?: NightGlowConfig;
  /**
   * 素材によっては、原点(pivot)が実際の形状から大きく離れている
   * (例: 数十万ユニット離れている)ことがあり、その場合はposition/scaleを
   * いくら変えても意図した場所に表示されません。
   * autoFitをtrueにすると、モデルの実寸を自動計測して
   *  ・XZ方向: 形状の中心を原点に合わせる
   *  ・Y方向: 形状の底面を原点(y=0)に合わせる(床に接地する想定)
   *  ・最長辺が1ユニットになるよう自動でスケール補正する
   * ため、position/scaleが直感的に効くようになります。
   * 見え方がおかしい/どこにも表示されない新しい素材を追加したときに
   * まず試してみてください。
   */
  autoFit?: boolean;
}

/** nightGlow.emissiveMapPathが指定されている場合だけテクスチャを読み込むための内部コンポーネント */
function EmissiveMaskLoader({
  path,
  onLoaded,
}: {
  path: string;
  onLoaded: (tex: THREE.Texture) => void;
}) {
  const texture = useTexture(path);
  useEffect(() => {
    // glTFのUV座標系に合わせる(three.jsのデフォルトテクスチャと上下が逆のため)
    texture.flipY = false;
    texture.needsUpdate = true;
    onLoaded(texture);
  }, [texture, onLoaded]);
  return null;
}

/**
 * .glb/.gltf モデルを読み込んで配置する共通コンポーネント。
 * キャッシュされたシーンをそのまま使うと複数箇所で使い回した際に
 * 干渉するため、cloneして独立したインスタンスとして扱います。
 *
 * 複製には three.js 標準の Object3D.clone() ではなく
 * three-stdlib の SkeletonUtils.clone() を使っています(ボーン付き
 * モデルでも安全に複製するため)。
 *
 * recolor / nightGlow で対象にするマテリアルは、複製時に
 * (キャッシュされた元のシーンと共有されないよう)個別に複製してから
 * 色を書き換えています。
 */
export function GltfModel({
  path,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  recolor,
  nightGlow,
  autoFit,
}: GltfModelProps) {
  const { scene } = useGLTF(path);
  const isNight = useSceneStore((s) => s.timeOfDay === "night");
  const [emissiveMap, setEmissiveMap] = useState<THREE.Texture | null>(null);

  const cloned = useMemo(() => {
    // グローバル設定(MATERIAL_THEME)より、このコンポーネント個別のrecolorを優先
    const mergedRecolor = { ...MATERIAL_THEME, ...recolor };
    
    const raw = SkeletonUtils.clone(scene) as THREE.Object3D;
    raw.traverse((obj) => {  
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;

      const material = mesh.material as THREE.MeshStandardMaterial;
      const matName = material?.name;
      const needsRecolor = !!(matName && mergedRecolor[matName]);
      const needsGlow = !!(nightGlow && matName && nightGlow.materialNames.includes(matName));
      if (!needsRecolor && !needsGlow) return;

      // 共有マテリアル(useGLTFがキャッシュしている元のシーンのマテリアル)を
      // 直接書き換えないよう、対象パーツだけ複製してから変更する
      mesh.material = material.clone();
      if (needsRecolor) {
        (mesh.material as THREE.MeshStandardMaterial).color = new THREE.Color(mergedRecolor[matName]);
      }
    });

    if (!autoFit) return raw;

    // 形状の実際のバウンディングボックスを計測し、中心・接地面・大きさを正規化する
    const box = new THREE.Box3().setFromObject(raw);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 1e-6);

    const wrapper = new THREE.Group();
    raw.position.set(-center.x, -box.min.y, -center.z);
    wrapper.add(raw);
    wrapper.scale.setScalar(1 / maxDim);
    return wrapper;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  useEffect(() => {
    if (!nightGlow) return;
    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material as THREE.MeshStandardMaterial;
      if (!material?.name || !nightGlow.materialNames.includes(material.name)) return;
      material.emissive = new THREE.Color(nightGlow.color ?? "#ffffff");
      material.emissiveIntensity = isNight ? nightGlow.intensity ?? 1 : 0;
      if (nightGlow.emissiveMapPath) {
        if (emissiveMap) {
          material.emissiveMap = emissiveMap;
          material.needsUpdate = true;
        }
      } else if (material.emissiveMap) {
        material.emissiveMap = null;
        material.needsUpdate = true;
      }
    });
  }, [isNight, cloned, nightGlow, emissiveMap]);

  return (
    <>
      {nightGlow?.emissiveMapPath && (
        <EmissiveMaskLoader path={nightGlow.emissiveMapPath} onLoaded={setEmissiveMap} />
      )}
      <primitive object={cloned} position={position} rotation={rotation} scale={scale} />
    </>
  );
}
