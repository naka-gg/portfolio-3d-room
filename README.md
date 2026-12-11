# My Room — 3D Interactive Portfolio

3Dの部屋を舞台にした、インタラクティブなポートフォリオサイトです。
部屋の中を見回し、デスクや小物をクリックすると、自己紹介・制作物・スキル・連絡先などの情報が表示されます。

**🔗 Demo:** https://naka-gg-room.vercel.app/

<!-- スクリーンショットを追加する場合: ![My Room](docs/screenshot.png) -->

## 主な機能

- **3Dの部屋の探索**：マウスのドラッグとホイールで、部屋の中を見回したりズームしたりできます
- **デスクへの自動ズームイン**：デスク上のアイテムをクリックすると、カメラがデスクに寄ります
- **アイテムと情報パネルの連動**

  | 部屋のアイテム | 表示されるパネル |
  | --- | --- |
  | 書類 | About Me |
  | PCモニター | Works |
  | ノートPC | Skills |
  | スマートフォン | Contact |
  | コルクボード | Guide |
  | ポスター | Credit |
  | 楽器・レコード類 | Music |

- **昼/夜モードの切り替え**：照明が切り替わり、夜には星空と流れ星を楽しめます
- **BGM・音楽プレイヤー**：BGMの再生/停止ができ、プレイリストから曲を選べます
- **視点のリセット**：ボタン1つで初期視点に戻れます
- **レスポンシブ対応**：PCだけでなく、スマートフォン・タブレット（縦向き/横向き）でも快適に閲覧できます（詳細は下記）

## レスポンシブ対応

PC・タブレット・スマートフォンのどの画面でも、3Dの部屋とUIが見やすく操作しやすいように調整しています。

### 画面サイズに合わせたカメラ補正

- **部屋全体が必ず収まる初期視点**：縦長の画面では、部屋全体（床・壁を含む範囲）を画面に投影し、すべて画面内に収まるカメラ距離を二分探索で自動計算しています。さらに、部屋の左右の余白が均等になるように注視点を横にずらしています
- **デスク表示の距離調整**：縦長の画面では、デスクへズームインしたときにデスク全体が見えるよう、画面の縦横比に応じてカメラを後ろに下げています
- **画面回転・リサイズへの追従**：縦向き⇔横向きの切り替えやウィンドウサイズの変更に合わせて、カメラの位置と操作できる範囲を計算し直しています

### 端末に合わせたUIの切り替え

| 画面 | 主な表示 |
| --- | --- |
| PC | 画面の左右に大きな文字のナビゲーションを表示 |
| タブレット | 右上のハンバーガーメニューにすべてのメニュー（About Me〜Credit）をまとめて表示。ロゴはズームインに合わせて薄くなり、消えていきます |
| スマートフォン | タブレットの表示に加え、情報パネルを画面いっぱいに表示 |

- 画面の判定条件は [src/hooks/useMediaQuery.ts](src/hooks/useMediaQuery.ts) にまとめ、CSS の `@media` と同じ値を使っています（幅 1024px 以下、または高さ 500px 以下をスマホ・タブレットとしています）。スマホを横向きにしたときも、スマホ用の表示になります
- デスク表示中の「Back」ボタンは、ハンバーガーメニューと重ならないように左上へ移動しています

### タッチ操作・スマホ特有の問題への対応

- **ドラッグ／ピンチ操作**：1本指のドラッグで見回し、ピンチでズームできます。アイテムはタップで選べます
- **ホバー演出の出し分け**：タッチ操作ではホバーが解除されず拡大表示が残ってしまうため、ホバー演出はマウス操作のときだけ表示しています（`@media (hover: hover)` / `pointerType` で判定）
- **押しやすいボタン**：スマホ・タブレットでは右下の操作ボタンを 48px 角に大きくし、ダブルタップによる画面の拡大を無効にしています
- **iOS Safari への対応**
  - 画面の高さに `100dvh` を使い、ツールバーに隠れて右下のボタンが押せなくなる問題を防いでいます
  - `viewport-fit=cover` と `env(safe-area-inset-*)` で、ノッチやホームバーにボタンが重ならないようにしています
  - 横向きにしたときに文字が自動で拡大される現象や、画面を引っ張ったときのバウンドを抑えています
- **ブラウザのバーの色**：`theme-color` を設定し、ブラウザのアドレスバーの色を部屋の色に合わせています

## 使用技術

| 分類 | 技術 |
| --- | --- |
| フレームワーク | React 19 / TypeScript |
| 3D | Three.js / React Three Fiber / @react-three/drei |
| 状態管理 | Zustand |
| ビルド | Vite |
| その他 | Font Awesome / react-markdown / oxlint |
| ホスティング | Vercel |

## セットアップ

Node.js 20.19 以上（または 22.12 以上）が必要です（Vite 8 の動作要件）。

```bash
# 依存関係をインストール
npm install

# 開発サーバーを起動 (http://localhost:5173)
npm run dev

# 本番ビルド (dist/ に出力)
npm run build

# ビルド結果をローカルで確認
npm run preview

# Lint
npm run lint
```

## ディレクトリ構成

```
public/
├─ models/                  … 3Dモデル(.glb)・発光用マスク画像
└─ audio/                   … BGM音源(.mp3)。再配布NGのためリポジトリには含めていません（開発時のみ手元に置く）
src/
├─ App.tsx                  … Canvas と UI オーバーレイの組み立て
├─ main.tsx                 … エントリーポイント
├─ index.css                … デザイントークン(配色・フォント等)・画面全体のレイアウト
├─ hooks/
│  └─ useMediaQuery.ts      … レスポンシブ判定(スマホ・タブレットの条件)と画面の判定用フック
├─ data/
│  ├─ content.ts            … 各パネルの文章(About/Skills/Works/Contact/Guide/Credit)
│  ├─ furniture.ts          … デスク以外の家具・小物の登録と配置
│  ├─ music.ts              … 音楽プレイヤーのプレイリスト
│  └─ materialTheme.ts      … マテリアルの配色テーマ
├─ store/
│  ├─ useSceneStore.ts      … 視点・開いているパネル・昼夜・デスク配置などの状態
│  └─ useMusicStore.ts      … 音楽再生の状態
├─ three/
│  ├─ Experience.tsx        … 3Dシーン全体の組み立て
│  ├─ Room.tsx              … 床・壁などの部屋の外枠
│  ├─ Desk.tsx              … デスク一式とクリック可能なアイテム
│  ├─ Furniture.tsx         … furniture.ts に登録した家具の描画
│  ├─ GltfModel.tsx         … .glb 読み込みの共通コンポーネント
│  ├─ Interactive.tsx       … クリック可能なオブジェクトの共通ラッパー(ホバー演出)
│  ├─ CameraRig.tsx         … 部屋全体 ⇄ デスク のカメラ移動・操作制御、画面の縦横比に応じたカメラ補正
│  ├─ Lighting.tsx          … 昼/夜の照明
│  ├─ StarField.tsx / ShootingStar.tsx / Particles.tsx … 星空・流れ星・光の粒の演出
│  └─ textures/             … 床のテクスチャ生成
└─ ui/
   ├─ HUD.tsx               … 操作ボタン(視点リセット・昼夜切替・BGM)と戻るボタン
   ├─ TimeToggle.tsx        … 昼/夜の切り替えボタン
   ├─ BgmPlayer.tsx         … BGMの再生/停止ボタン
   ├─ TitleOverlay.tsx      … タイトルとナビゲーション(スマホ・タブレットではハンバーガーメニュー)
   ├─ InfoPanel.tsx         … 各情報パネル
   ├─ ShootingStarA.tsx     … 画面上を流れる流れ星の演出
   ├─ MusicPlayerPanel.tsx  … 音楽プレイヤー
   ├─ LoadingOverlay.tsx    … 読み込み中の表示
   └─ EditPanel.tsx         … 配置調整モード(開発用・本番では無効)
```

## カスタマイズ

### 文章を編集する

表示する文章はすべて [src/data/content.ts](src/data/content.ts) にまとめてあり、このファイルを書き換えるとサイト全体に反映されます。

| データ | 内容 |
| --- | --- |
| `aboutMe` | About Me |
| `skillList` | Skills |
| `works` | Works |
| `contactLinks` | Contact |
| `guideContent` | Guide |
| `creditContent` | Credit |

※ サイト内の Credit パネルには素材の配布元のみを載せ、3Dモデルごとの詳細なクレジットはこの README の「[クレジット](#クレジット)」に記載しています。

### 家具・小物を追加する

1. `.glb` ファイルを `public/models/` に置きます
2. [src/data/furniture.ts](src/data/furniture.ts) の `FURNITURE_REGISTRY` に1件追加します

```ts
{
  id: "bookshelf",               // 一意なID
  label: "本棚",                  // 配置調整モードのタブに表示される名前
  path: "/models/bookshelf.glb",
  defaultPosition: [0, 0, 0],
  defaultRotation: [0, 0, 0],
  defaultScale: 1,
},
```

登録するだけで、シーンに描画され、配置調整モードでも調整できるようになります。

### 曲を追加する

1. 音源を Vercel Blob の `audio/` フォルダにアップロードします（開発中に試すだけなら `public/audio/` に置くだけで動きます）
2. [src/data/music.ts](src/data/music.ts) の `MUSIC_TRACKS` に1件追加します

### 音源の置き場所について

使用しているBGMは素材ファイルの再配布が禁止されているため、音源ファイルはこのリポジトリに含めていません（`public/audio/` は `.gitignore` に登録済み）。

- **本番**：Vercel Blob に置いた音源を再生します。読み込み先は環境変数 `VITE_AUDIO_BASE_URL` で指定します
- **開発**：`VITE_AUDIO_BASE_URL` が未設定のときは `public/audio/` のファイルを使います。手元で音を鳴らしたい場合は、配布元から音源をダウンロードして `aquarium.mp3` / `sept.mp3` / `swim-offvocal.mp3` という名前で置いてください

### 配置調整モード（開発用）

家具の位置・回転・大きさを、画面上のスライダーで調整できるモードです。
本番では無効にしているため、使うときは [src/App.tsx](src/App.tsx) と [src/ui/HUD.tsx](src/ui/HUD.tsx) のコメントアウトを外してください。
調整が終わったら「コードをコピー」を押し、出力された内容を `useSceneStore.ts` または `furniture.ts` の初期値に貼り付けます。

## デプロイ

Vercel で公開しています。`main` ブランチにプッシュすると自動でデプロイされます。

| 設定 | 値 |
| --- | --- |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| 環境変数 | `VITE_AUDIO_BASE_URL` = Vercel Blob の音源フォルダのURL（例：`https://xxxx.public.blob.vercel-storage.com/audio`） |

セキュリティ関連のレスポンスヘッダー（Content-Security-Policy など）は [vercel.json](vercel.json) で設定しています。外部のサイトから新しく画像や音声などを読み込む場合は、CSP にそのドメインを追加してください。

## 参考にしたサイト

- [Filbert Fernandes Portfolio](https://filbert-fernandes-portfolio.vercel.app/)
- [My Room in 3D](https://my-room-in-3d.vercel.app/)

## クレジット

本サイトでは、以下の素材を使用しています。各素材の著作権は、それぞれの作者に帰属します。

### BGM

| 曲名 | アーティスト | 出典 |
| --- | --- | --- |
| Aquarium | もえるごみ | [MOERU MUSIC](https://moerumusic.com/freebgm) |
| Sept. | もえるごみ | [MOERU MUSIC](https://moerumusic.com/freebgm) |
| swim offVocal | もえるごみ | [MOERU MUSIC](https://moerumusic.com/freebgm) |

### 3Dモデル

[Poly Pizza](https://poly.pizza/) で配布されている素材を使用しています。
以下のモデルは [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) のライセンスで提供されています（クレジット表記が不要な素材は記載を省略しています）。

| 使用箇所 | モデル | 作者 |
| --- | --- | --- |
| モニター | [Monitor](https://poly.pizza/m/5qZ5IaClHHw) | Poly by Google |
| キーボード | [Keyboard](https://poly.pizza/m/fOy2zvPJAj-) | Alex Safayan |
| マウス | [Computer mouse](https://poly.pizza/m/6ikB7PIRVyd) | Poly by Google |
| ノートPC | [Laptop](https://poly.pizza/m/6eBS-C3E33W) | Poly by Google |
| スマートフォン | [Cell phone](https://poly.pizza/m/3oGDGMrc6rm) | Poly by Google |
| 書類 | [Small Stack of Paper](https://poly.pizza/m/aiBozYlPe--) | Jarlan Perez |
| オフィスチェア | [Office Chair](https://poly.pizza/m/dCEsSsJJ1Md) | CMHT Oculus |
| コルクボード | [Cork Board](https://poly.pizza/m/5Ql0Sdq6fmy) | Jarlan Perez |
| ポラロイド写真 | [Polaroids](https://poly.pizza/m/6BgcoF0LL6y) | Jarlan Perez |
| ポスター1 | [Wall Art 06](https://poly.pizza/m/1U5roiXQZAM) | Jarlan Perez |
| ポスター2 | [Wall Art 02](https://poly.pizza/m/8jLn8Mvk8v2) | Jarlan Perez |
| ブラインド | [Window Blinds](https://poly.pizza/m/0cXeRYAnxCi) | Alex Safayan |
| ギター | [Acoustic Guitar](https://poly.pizza/m/bf6_h_1wp2D) | Dave Edwards |
| MP3プレイヤー | [MP3 player](https://poly.pizza/m/1-LS9YxIN5A) | Poly by Google |
| MIDIコントローラ | [Midi controller](https://poly.pizza/m/155LOgjwUy2) | Gabriel Ibias |
| ヘッドフォン | [Headphones](https://poly.pizza/m/EwlPidEswV) | J-Toastie |
| ギターアンプ | [Guitar Amp](https://poly.pizza/m/3FiWjHDj0Zf) | Poly by Google |
| ルービックキューブ | [Rubik's cube](https://poly.pizza/m/fOzaoeVGlG9) | Poly by Google |
| ペンギン | [Penguin](https://poly.pizza/m/fBXvsC6pe_V) | Poly by Google |
| アヒル | [Rubber Duck](https://poly.pizza/m/9pffFcv7LSm) | Poly by Google |
| 宇宙飛行士 | [Astronaut](https://poly.pizza/m/dLHpzNdygsg) | Poly by Google |
| 五重塔 | [Pagoda](https://poly.pizza/m/1zS7ucaAd4J) | Poly by Google |
| 盆栽 | [Bonsai](https://poly.pizza/m/44XK5UHTd4Q) | Don Carson |
| ドッグフード | [Dog bowl](https://poly.pizza/m/eA4LSFu4lj1) | Poly by Google |
| ハンバーガー | [Cheeseburger](https://poly.pizza/m/eke7qcu_FR2) | Poly by Google |
| ポテト | [French fries](https://poly.pizza/m/4hpYt9IW-1k) | Poly by Google |
| コーヒー | [Coffee cup](https://poly.pizza/m/fIuM_PW5prV) | Poly by Google |
| スペースシャトル | [Space Shuttle](https://poly.pizza/m/djxolbz_CYC) | Poly by Google |
| 自転車 | [Bicycle](https://poly.pizza/m/b6USSQA731J) | Poly by Google |
| 観葉植物 | [House plant](https://poly.pizza/m/3qh9saogdJd) | Poly by Google |
| レコードプレーヤー | [Record player](https://poly.pizza/m/4-d0cvpHjpS) | Poly by Google |
| レコード | [Vinyl record](https://poly.pizza/m/a_NspNjwTYv) | Poly by Google |
| レコードスタック | [vinyl stack 2](https://poly.pizza/m/7leUA3Sg4iV) | TRASH - TANUKI |

一部のモデルは、色や形状を改変して使用しています。

### フォント

[Google Fonts](https://fonts.google.com/)（Baloo 2 / Quicksand / Inter / Anton）を使用しています。いずれも [SIL Open Font License](https://openfontlicense.org/) で提供されています。

### アイコン

[Font Awesome Free](https://fontawesome.com/)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) / [MIT License](https://opensource.org/licenses/MIT)）を使用しています。

## 今後の予定

- コード分割と 3D モデルの圧縮による、初回読み込みの高速化
- 部屋の家具へのインタラクションの追加
