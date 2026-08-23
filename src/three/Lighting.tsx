import { useSceneStore } from "../store/useSceneStore";

/** 朝(day)/夜(night)で照明のプリセットを切り替えます */
export function Lighting() {
  const isNight = useSceneStore((s) => s.timeOfDay === "night");

  if (isNight) {
    return (
      <>
        {/* 夜のほの暗い環境光(青みがかった色) */}
        <ambientLight intensity={0.28} color="#39447a" />
        {/* 月明かり */}
        <directionalLight position={[4, 7, 3]} intensity={0.25} color="#7b8fd6" castShadow shadow-mapSize={[1024, 1024]} />
        {/* 部屋の中の暖色系ランプ・ネオン風の補助光 */}
        <pointLight position={[-2.6, 2.8, -2.6]} intensity={0.5} color="#8ecae6" distance={5} />
        <pointLight position={[1.2, 2, -0.5]} intensity={0.6} color="#ff8c69" distance={4} />
      </>
    );
  }

  return (
    <>
      {/* やわらかい環境光 */}
      <ambientLight intensity={0.7} color="#fff3e6" />
      {/* 窓から差し込むメインライト */}
      <directionalLight
        position={[4, 6, 3]}
        intensity={1.15}
        color="#fff6ea"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      {/* 部屋の奥からの補助光(かわいい雰囲気のリムライト) */}
      <pointLight position={[-2.2, 2.4, -2.2]} intensity={0.3} color="#8ecae6" />
      <pointLight position={[1.4, 1.8, 0.6]} intensity={0.22} color="#ff8c69" />
    </>
  );
}
