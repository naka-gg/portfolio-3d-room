import * as THREE from "three";

/**
 * 木目のフローリング風テクスチャをCanvasで生成します。
 * 外部画像を使わず、コード上で完結するローポリ向けのシンプルな木目パターンです。
 */
export function createWoodFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const baseColors = ["#bc8a67", "#b3815c", "#c3916e", "#af7d58", "#b98763"];
  /**
   白系   ["#c4bdb8", "#c2bdb9", "#c5c1bd", "#b2aeab", "#b4aeaa"];
   濃茶色 ["#bc8a67", "#b3815c", "#c3916e", "#af7d58", "#b98763"];
   薄茶色 ["#c89f7c", "#c09672", "#cfa683", "#bc9370", "#c59c79"];
  */

  ctx.fillStyle = "#c59c79";
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const plankHeight = size / rows;
  const plankWidth = size / 2;

  for (let row = 0; row < rows; row++) {
    const y = row * plankHeight;
    const rowOffset = row % 2 === 0 ? 0 : plankWidth / 2;

    for (let col = -1; col < 3; col++) {
      const x = col * plankWidth + rowOffset;
      const colorIndex = Math.abs(row * 3 + col) % baseColors.length;
      ctx.fillStyle = baseColors[colorIndex];
      ctx.fillRect(x, y, plankWidth, plankHeight);

      // 板と板の継ぎ目のライン
      ctx.strokeStyle = "rgba(92, 58, 30, 0.36)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 0.5, y + 0.5, plankWidth - 1, plankHeight - 1);

      // 木目の筋(シンプルな曲線)
      ctx.strokeStyle = "rgba(90, 56, 29, 0.16)";
      ctx.lineWidth = 1;
      for (let g = 0; g < 3; g++) {
        const gy = y + plankHeight * (0.22 + g * 0.28);
        ctx.beginPath();
        ctx.moveTo(x + 6, gy);
        ctx.bezierCurveTo(
          x + plankWidth * 0.3,
          gy + 4,
          x + plankWidth * 0.7,
          gy - 4,
          x + plankWidth - 6,
          gy
        );
        ctx.stroke();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
