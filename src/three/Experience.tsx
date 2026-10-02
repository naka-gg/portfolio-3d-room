import { Room } from "./Room";
import { Desk } from "./Desk";
import { Furniture } from "./Furniture";
import { Lighting } from "./Lighting";
import { CameraRig } from "./CameraRig";
import { Particles } from "./Particles";

/** Canvas内部に配置する3Dシーン全体 */
export function Experience() {

  return (
    <>
      {/* 背景は透明。領域外の見た目は ParticlesBackground 側で描画 */}
      <Lighting />
      <Room />
      <Desk />
      <Furniture />
      <Particles />
      <CameraRig />
    </>
  );
}
