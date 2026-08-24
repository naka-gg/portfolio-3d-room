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
  const bg = isNight ? "#1a1c2e" : "#eaf4ff";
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
