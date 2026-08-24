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

デスク一式（L字デスク・椅子・モニター・キーボード・マウス・ノートPC・スマホ・書類）は、
いただいた実際の `.glb` モデル（`public/models/`）を読み込んで配置しています。
部屋の床・壁・窓・天井照明などは、引き続きThree.jsのプリミティブ形状で構成したシンプルな
プレースホルダーです。

### 配置座標の調整について(重要)

モデルの実寸(バウンディングボックス)をもとに初期配置していますが、**モデルの
どちらが「正面」かはコードから判別できないため、あくまで最初の目安値**です。
向きや位置がおかしい場合は、下記の「配置調整モード」を使って画面上で直接
調整するのが一番早くて確実です。

### 配置調整モードについて(重要・おすすめ)

画面左上の「🛠 配置調整」ボタンを押すと、デスク上の各素材（デスク本体・椅子・
モニター・キーボード・マウス・書類・ノートPC・スマホ）の位置・回転・大きさを、
コードを直接書き換えずにスライダーでその場調整できるパネルが開きます。

1. パネル上部のタブで動かしたい素材を選ぶ
2. 位置(X/Y/Z)・回転(度)・その素材だけの倍率のスライダーで調整
3. 気に入ったら「コードをコピー」を押す
4. コピーされた内容を `src/store/useSceneStore.ts` の
   `DEFAULT_DESK_LAYOUT` と `DEFAULT_DESK_SCALE` にそのまま貼り替える

これで、次回起動時からその配置がデフォルトになります。
「初期値に戻す」でいつでもやり直せます。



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

## 3.5. デスク以外の家具・小物を追加する方法

ベッドやキャビネットなど、デスク周り以外の家具は `src/data/furniture.ts` の
`FURNITURE_REGISTRY` という配列で一元管理しています。新しい `.glb` を
追加したいときは、**このファイルを編集するだけ**で反映されます。

1. モデルファイルを `public/models/` に置く（例: `public/models/bookshelf.glb`）
2. `src/data/furniture.ts` の `FURNITURE_REGISTRY` 配列に1件追加する

```ts
export const FURNITURE_REGISTRY: FurnitureConfig[] = [
  // ...既存のbed, cabinet, lampはそのまま...
  {
    id: "bookshelf",              // 好きな一意な文字列
    label: "本棚",                 // 配置調整モードのタブに出る名前
    path: "/models/bookshelf.glb",
    defaultPosition: [0, 0, 0],   // 最初はざっくりでOK
    defaultRotation: [0, 0, 0],
    defaultScale: 1,
  },
];
```

3. `npm run dev` で確認し、画面左上の「🛠 配置調整」→「その他の家具」タブに
   自動的に追加されているので、そこで位置・回転・大きさを調整する
4. 決まったら「コードをコピー」→ `FURNITURE_REGISTRY` を丸ごと置き換え

この登録だけで、3Dシーンへの描画・配置調整モードでの調整対象への追加が
自動的に行われます（`Furniture.tsx` や `EditPanel.tsx` 自体は触らなくてOK）。

デスク上のクリックして情報パネルを開くタイプの素材（書類・PC・スマホなど）を
追加したい場合は、`src/three/Desk.tsx` と `src/store/useSceneStore.ts` の
`DeskItemKey` / `DEFAULT_DESK_LAYOUT` の方に手を加える形になります
（クリック判定・情報パネルとのひも付けが必要なため、デスク以外の家具より
一手間増えます）。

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
