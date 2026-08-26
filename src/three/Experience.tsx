import { Room } from "./Room";
import { Desk } from "./Desk";
import { Furniture } from "./Furniture";
import { Lighting } from "./Lighting";
import { CameraRig } from "./CameraRig";
import { Particles } from "./Particles";
import { useSceneStore } from "../store/useSceneStore";

/** Canvas内部に配置する3Dシーン全体 */
export function Experience() {
  const isNight = useSceneStore((s) => s.timeOfDay === "night");
  // 部屋の領域外(Canvas背景)。昼は天井照明と同じオレンジに。夜はそのまま暗い紺色。
  const bg = isNight ? "#1a1c2e" : "#cb6e2b";
  const fogNear = isNight ? 5 : 9;
  const fogFar = isNight ? 12 : 18;

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, fogNear, fogFar]} />
      <Lighting />
      <Room />
      <Desk />
      <Furniture />
      <Particles />
      <CameraRig />
    </>
  );
}
