# CLAUDE.md

Claude Code がこのリポジトリで作業するときの前提と、これまでの作業記録です。
機能・ディレクトリ構成・カスタマイズ方法は [README.md](README.md) を参照してください（ここには重複して書きません）。

## プロジェクト概要

- 3Dの部屋をクリックして見て回るポートフォリオサイト（React + React Three Fiber + Vite + TypeScript）
- GitHub の公開リポジトリ。`main` に push すると Vercel（プロジェクト名 `naka-gg-room`）が自動でデプロイする
- ブランチ: `main`（本番）、`archive/flat-particles`（旧案の保管用）

## コマンド

```bash
npm run dev      # 開発サーバー (http://localhost:5173)
npm run build    # tsc -b && vite build
npm run lint     # oxlint
npm run preview  # ビルド結果の確認
```

## 守ること

- **音源ファイルをコミットしない**。BGM（MOERU MUSIC / もえるごみ）は素材の再配布が禁止されている。`public/audio/` は `.gitignore` 済み。本番は Vercel Blob から配信する
  - 曲のURLは [src/data/music.ts](src/data/music.ts) の `audioUrl()` で組み立てる。環境変数 `VITE_AUDIO_BASE_URL`（Vercel の Production / Preview に設定済み）が未設定なら `/audio` を使う
  - 曲を追加するときは、ユーザーに Vercel Blob の `audio/` フォルダへアップロードしてもらう
- **外部ドメインから何か読み込むときは [vercel.json](vercel.json) の CSP に追加する**。今許可しているのは Google Fonts と `*.public.blob.vercel-storage.com`（音声）だけ。`'wasm-unsafe-eval'` は3Dモデルのデコーダー（WebAssembly）に必要なので外さない
- **コミットのメールアドレスは noreply**（`302389202+naka-gg@users.noreply.github.com`、git のグローバル設定）。個人の Gmail アドレスをリポジトリやコミットに入れない。GitHub 側で「Block command line pushes that expose my email」がオン
- `ReactMarkdown` に生のHTMLを許可する設定（`rehype-raw` など）や `dangerouslySetInnerHTML` は使わない。`target="_blank"` のリンクには `rel="noreferrer"` を付ける
- 配置調整モード（EditPanel）は開発用。本番ではコメントアウトしたままにする

## 作業記録

### 2026-12-10

**レスポンシブ対応**（aad6fde〜2907a0f）
- 画面サイズに合わせたカメラ補正（[src/three/CameraRig.tsx](src/three/CameraRig.tsx)）、`useMediaQuery` フックの追加
- スマホ向けの UI 切り替え（TitleOverlay / HUD / InfoPanel / LoadingOverlay の CSS）
- 詳細は README の「レスポンシブ対応」の節

**文言・見た目の調整**（4268354, cc67417, bd3b287）
- デプロイURLの反映、ファビコンを家アイコンに変更
- Credit 内の文章、夜モードの文字色、サイトタイトルの変更
- README 更新、Guide の微修正

**セキュリティ対応**（211047b）
- 点検の結果、問題なしだったもの: 秘密情報（APIキー・`.env` 等）なし、`npm audit` 0件、XSS の入口なし、外部リンクの `rel` 設定済み、本番で `/.git/config`・`/.env`・ソース・`.map` は404、HSTS 有効、.glb にPCのパスやユーザー名なし
- 対応したこと:
  1. 音源を Vercel Blob 配信に変更（上記「守ること」参照）。ファイル名を `aquarium.mp3` / `sept.mp3` / `swim-offvocal.mp3` に変更
  2. [vercel.json](vercel.json) に CSP / `X-Frame-Options: DENY` / `nosniff` / `Referrer-Policy` / `Permissions-Policy` を追加。本番でCSP違反0件、音の再生もユーザーが確認済み
  3. git の履歴を書き換え、全コミット（`main` と `archive/flat-particles` の両方）から音源ファイル（過去に削除した分も含め10ファイル）と Gmail アドレスを削除して force push
  4. Vercel の旧音源入りの古いデプロイを削除。作業用のローカルバックアップ（書き換え前のリポジトリと音源）も削除済み
- 残っていること（任意）: 古いコミットのURLを直接知っている人は GitHub のキャッシュでしばらく見られる可能性がある。完全に消すなら GitHub Support に sensitive data removal を依頼する
- 注意: 履歴を書き換えたため、他のPCにある古いクローンは使わずにクローンし直すこと（古い履歴を push し直さないため）
- 補足: 同じ日に GitHub の草の濃淡が薄く見えたが、12/10 のコミット数が突出して多い（11件）ための相対表示で、書き換えの影響ではない（日付・件数とも維持されていることを確認済み）

### 2026-12-11

**3Dモデルのライセンス確認**
- Poly Pizza のモデルは CC BY 3.0 か CC0 なので、公開リポジトリに置くこと自体は問題ない（音源とは違い再配布可）。CC BY のものは README の「クレジット」の表に作者・元ページへのリンクを載せる
- 表記漏れだった Window Blinds（Alex Safayan、CC BY 3.0）を README に追記。色や形を変えたモデル（Wall Art の色違い、ギター、自転車、スマホなど）があるため、「一部のモデルは、色や形状を改変して使用しています。」の一文も追記
- 新しくモデルを追加するときは、配布ページでライセンスを確認し、CC BY なら README のクレジットに追加する
