export function Lighting() {
  return (
    <>
      {/* やわらかい環境光 */}
      <ambientLight intensity={0.65} color="#fff3e6" />
      {/* 窓から差し込むメインライト */}
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.1}
        color="#fff6ea"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      {/* 部屋の奥からの補助光(かわいい雰囲気のリムライト) */}
      <pointLight position={[-3, 3, -3]} intensity={0.4} color="#8ecae6" />
      <pointLight position={[2, 2.5, 1]} intensity={0.3} color="#ff8c69" />
    </>
  );
}
