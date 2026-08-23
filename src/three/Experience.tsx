import { Room } from "./Room";
import { Desk } from "./Desk";
import { Lighting } from "./Lighting";
import { CameraRig } from "./CameraRig";
import { Particles } from "./Particles";

/** Canvas内部に配置する3Dシーン全体 */
export function Experience() {
  return (
    <>
      <color attach="background" args={["#eaf4ff"]} />
      <fog attach="fog" args={["#eaf4ff", 9, 18]} />
      <Lighting />
      <Room />
      <Desk />
      <Particles />
      <CameraRig />
    </>
  );
}
