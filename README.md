# My Room — 3D Interactive Portfolio

React / TypeScript / React Three Fiber (Three.js) で作られた、3Dの部屋を舞台にしたポートフォリオサイトです。
部屋全体を見渡す状態から、デスクをクリックしてズームイン → デスク上のアイテムをクリックすると
自己紹介・スキル・実績・連絡先の各情報が表示されます。

## 1. セットアップ

```bash
# 依存関係をインストール
npm install

# 開発サーバーを起動 (http://localhost:5173)
npm run dev

# 本番ビルド
npm run build

# ビルド後のプレビュー
npm run preview
```

Node.js 18 以上を推奨します。

## 2. 現在の状態について（重要）

このプロジェクトの3Dオブジェクト（床・壁・デスク・椅子・書類・PC・本・スマホなど）は、
**すべてThree.jsのプリミティブ形状（Box, Cylinder, Icosahedronなど）を組み合わせて作った
プレースホルダー**です。挙動・カメラ演出・クリック判定・情報パネルの仕組みはすべて完成していますが、
見た目をよりリッチにしたい場合は、Kenney.nlなどから取得した実際の`.glb`モデルに差し替えることを想定して設計しています。

（サンドボックス環境の制約上、kenney.nl / itch.io から直接アセットをダウンロードすることができなかったため、
　同じ「かわいい・ローポリ」の世界観をコードで再現したプレースホルダーを用意しました。）

### おすすめの低ポリ素材配布サイト

- [Kenney - Furniture Kit](https://kenney.nl/assets/furniture-kit) （CC0ライセンス、商用可・クレジット不要）
- [Kenney - 3D系アセット一覧](https://kenney.nl/assets?q=3d) （部屋小物・雑貨系が豊富）
- [mreliptik - Office Low Poly Pack](https://mreliptik.itch.io/office-low-poly-pack)
- [digitalsin - Low Poly Office Essentials](https://digitalsin.itch.io/low-poly-office-essentials)
- [Poly Pizza](https://poly.pizza/) （Google Poly由来のローポリモデルを検索可能）
- [Sketchfab](https://sketchfab.com/) （"CC Attribution" などライセンスを要確認）

ライセンス表記が必要な素材を使う場合は、フッターやAbout panelなどにクレジットを記載してください。

## 3. 実際の3Dモデルに差し替える手順

1. Kenney等からダウンロードした `.glb` / `.gltf` ファイルを `public/models/` に配置
   （例: `public/models/desk.glb`）
2. `@react-three/drei` の `useGLTF` でモデルを読み込みます。

```tsx
// 例: src/three/Desk.tsx の一部を置き換える場合
import { useGLTF } from "@react-three/drei";

function DeskModel() {
  const { scene } = useGLTF("/models/desk.glb");
  return <primitive object={scene} scale={0.5} />;
}

useGLTF.preload("/models/desk.glb");
```

3. 既存の `<mesh>` ブロックを `<DeskModel />` のようなコンポーネントに置き換えるだけでOKです。
   `Interactive` コンポーネントでラップしている部分（クリック判定・ホバー演出）はそのまま使えます。
4. モデルの向き・サイズが合わない場合は `position` / `rotation` / `scale` を調整してください。
5. GLTFの階層内にある特定パーツだけをクリック可能にしたい場合は、Blender等で該当メッシュに
   わかりやすい名前（例: `Screen`, `Document`）を付けておくと、`scene.getObjectByName()` で
   参照でき、ワンオブジェクト単位でのInteractive化がしやすくなります。

## 4. コンテンツ（文章）の編集

すべてのテキストは `src/data/content.ts` にまとまっています。ここを書き換えるだけで、
自己紹介・経歴・強み・スキル一覧・実績・連絡先リンクがサイト全体に反映されます。

```
src/data/content.ts
├─ aboutMe        … 📄 書類 → About Me パネルの内容
├─ skillList      … 💻 PC   → Skills パネルの内容
├─ works          … 📚 本   → Works パネルの内容
└─ contactLinks   … 📱 スマホ → GitHub/SNS/Contact パネルの内容
```

## 5. プロジェクト構成

```
src/
├─ App.tsx                  … Canvas とUIオーバーレイの組み立て
├─ main.tsx                 … エントリーポイント
├─ index.css                … デザイントークン(配色・フォント等)
├─ store/
│  └─ useSceneStore.ts      … 画面状態(overview/desk, 開いているパネル)をZustandで管理
├─ data/
│  └─ content.ts            … ポートフォリオの文章データ(ここを編集)
├─ three/
│  ├─ Experience.tsx        … 3Dシーン全体の組み立て
│  ├─ Room.tsx               … 床・壁・窓・植物・棚などの部屋シェル
│  ├─ Desk.tsx                … デスク・椅子・クリック可能なオブジェクト
│  ├─ Interactive.tsx         … クリック可能オブジェクトの共通ラッパー(ホバー演出・リング表示)
│  ├─ CameraRig.tsx           … overview⇄deskのカメラズーム演出 + OrbitControls制御
│  ├─ Lighting.tsx            … ライティング
│  └─ Particles.tsx           … 浮遊する光の粒(雰囲気演出)
└─ ui/
   ├─ HUD.tsx / hud.css               … 名前・肩書き・戻るボタン・ヒント表示
   ├─ InfoPanel.tsx / infoPanel.css   … About/Skills/Works/Contactの情報パネル
   └─ LoadingOverlay.tsx / loadingOverlay.css … アセット読み込み中の表示
```

## 6. カメラ・視点操作の仕様

- **overview（初期状態）**: 部屋全体を見渡せる視点。マウスドラッグで一定範囲内を見回せます（`CameraRig.tsx`の`VIEWS.overview`）。
- デスクまたは椅子をクリックすると、`desk` モードに遷移し、カメラが自動でデスク上にズームインします。
- **desk（ズーム状態）**: マウスドラッグで机の上を狭い範囲で見回せます。書類・PC・本・スマホをクリックすると対応する情報パネルが右からスライドインします。
- 画面右上の「← 部屋にもどる」ボタンで overview に戻れます。
- カメラの位置・見る範囲・ズーム制限は `src/three/CameraRig.tsx` の `VIEWS` オブジェクトで調整できます。

## 7. デザインについて

「かわいい・シンプルなローポリ」をテーマに、以下のトークンで統一しています（`src/index.css`）。

- カラー: クリーム背景 + コーラル(`#ff8c69`)・ミント(`#7fd1ae`)・スカイブルー(`#8ecae6`)のアクセント
- フォント: 見出し = `Baloo 2`（丸ゴシック調で親しみやすい）、UI = `Quicksand`、本文 = `Inter`
- 3Dオブジェクトは `flatShading` を有効にし、`icosahedronGeometry` などファセットの効いたジオメトリを使うことで
  ローポリらしい質感を表現しています。

## 8. デプロイ

Vercel / Netlify いずれも `npm run build` の成果物 (`dist/`) をそのままデプロイ可能です。

```bash
npm i -g vercel
vercel
```

## 9. 参考にしたサイト

- https://filbert-fernandes-portfolio.vercel.app/
- https://my-room-in-3d.vercel.app/

## 10. 今後の改善アイデア

- Kenney等の実素材への差し替え（本README 3章参照）
- モバイル向けのタッチ操作最適化（ピンチズーム、タップでの視点固定など）
- ページロード時のカメラフライインアニメーション
- デスク以外の家具（本棚・ベッドなど）へのインタラクション追加
- `React.lazy` + `Suspense` によるコード分割（現状バンドルサイズがやや大きいため）
