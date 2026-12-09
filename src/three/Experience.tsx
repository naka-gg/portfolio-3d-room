import { Room } from "./Room";
import { Desk } from "./Desk";
import { Furniture } from "./Furniture";
import { Lighting } from "./Lighting";
import { CameraRig } from "./CameraRig";
import { Particles } from "./Particles";
import { StarField } from "./StarField";
import { ShootingStarB, ShootingStarC } from "./ShootingStar";
import { useSceneStore, SCENE_BG } from "../store/useSceneStore";

/** Canvas内部に配置する3Dシーン全体 */
export function Experience() {
  const isNight = useSceneStore((s) => s.timeOfDay === "night");
  // 部屋の領域外(Canvas背景)。色はApp.tsxでブラウザのバーの色にも使うため、ストア側で定義
  const bg = SCENE_BG[isNight ? "night" : "day"];

  return (
    <>
      <color attach="background" args={[bg]} />
      <Lighting />
      <Room />
      <Desk />
      <Furniture />
      <Particles />
      <StarField />
      <ShootingStarB />
      <ShootingStarC />
      <CameraRig />
    </>
  );
}