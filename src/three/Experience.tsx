import { Room } from "./Room";
import { Desk } from "./Desk";
import { Furniture } from "./Furniture";
import { Lighting } from "./Lighting";
import { CameraRig } from "./CameraRig";
import { Particles } from "./Particles";
import { StarField } from "./StarField";
import { ShootingStarB, ShootingStarC } from "./ShootingStar";
import { useSceneStore } from "../store/useSceneStore";

/** Canvas内部に配置する3Dシーン全体 */
export function Experience() {
  const isNight = useSceneStore((s) => s.timeOfDay === "night");
  // 部屋の領域外(Canvas背景)。昼は天井照明と同じオレンジに。夜はそのまま暗い紺色。
  const bg = isNight ? "#2b2927" : "#db6816";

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