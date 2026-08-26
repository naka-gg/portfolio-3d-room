/**
 * Kenney Furniture Kit系アセットで共通して使われているマテリアル名ごとに、
 * 色をまとめて上書きするための設定です。
 *
 * ここで指定した色は、そのマテリアル名を持つ「すべてのモデル」に自動的に
 * 適用されます。例えば wood を指定すると、bedSingle.glb / deskCorner.glb /
 * bookcaseOpen.glb など"wood"マテリアルを使っている素材がまとめて変わります。
 * 同様に metal を指定すると、computerScreen.glb / computerKeyboard.glb /
 * chairDesk.glb などの"metal"マテリアルがまとめて変わります。
 *
 * 個別のモデルだけ別の色にしたい場合は、そのモデルを呼び出している側
 * (Desk.tsx や furniture.ts)の `recolor` プロパティで上書きできます。
 * そちらの指定がある場合は、このファイルの設定より優先されます。
 * (例: bedSingleの"carpet"だけオレンジにする、という個別指定は
 *  そのまま有効です)
 *
 * このKenneyキットで確認できている主なマテリアル名:
 *   wood / metal / metalDark / metalMedium / carpet / carpetWhite / lamp
 * (ランプ系は今回のご要望通り、ここでは対象にしていません)
 *
 * 使い方: 下の空のオブジェクトに、変更したいマテリアル名と色を追加してください。
 *   例:
 *     export const MATERIAL_THEME: Record<string, string> = {
 *       wood: "#c9935f",
 *       metal: "#8a9598",
 *     };
 */
export const MATERIAL_THEME: Record<string, string> = {
     wood: "#e9e5e2",
  // metal: "#8a9598",
  // metalDark: "#707070",
  // metalMedium: "#777777",
};