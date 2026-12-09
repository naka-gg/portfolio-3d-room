import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faScrewdriverWrench, faArrowsRotate, faSun, faVolumeHigh,
} from "@fortawesome/free-solid-svg-icons";

export const aboutMe = {
  name: "Your Name",
  role: "Frontend Engineer / Creative Developer",
  intro:
    "はじめまして。UI実装からインタラクティブな3D表現まで、\n" +
    "手を動かしながら「触って楽しいUI」を作るのが好きなフロントエンドエンジニアです。",
  history: [
    { period: "20XX - 20XX", text: "◯◯大学 情報工学科 卒業" },
    { period: "20XX - 現在", text: "◯◯株式会社にてWebフロントエンド開発に従事" },
    { period: "20XX -", text: "個人開発でReact Three Fiberを用いた作品制作を開始" },
  ],
  strengths: [
    "デザインの意図を汲んだピクセルパーフェクトな実装力",
    "Three.js / R3Fを用いたインタラクティブ表現の設計・実装",
    "パフォーマンスを意識したコンポーネント設計",
  ],
};

export const skillList = [
  { name: "HTML", level: 90 },
  { name: "CSS", level: 85 },
  { name: "JavaScript", level: 90 },
  { name: "TypeScript", level: 85 },
  { name: "React", level: 90 },
  { name: "React Native", level: 65 },
  { name: "Three.js", level: 70 },
];

export interface WorkItem {
  title: string;
  description: string;
  tags: string[];
  url?: string;
}

export const works: WorkItem[] = [
  {
    title: "Work Sample 01",
    description: "React + TypeScriptで制作したWebアプリ。状態管理にはZustandを採用。",
    tags: ["React", "TypeScript", "Zustand"],
    url: "https://example.com",
  },
  {
    title: "Work Sample 02",
    description: "React Three Fiberを用いたインタラクティブな3D表現サイト。",
    tags: ["React Three Fiber", "Three.js"],
    url: "https://example.com",
  },
  {
    title: "Work Sample 03",
    description: "React Nativeで開発したモバイルアプリ。",
    tags: ["React Native"],
    url: "https://example.com",
  },
];

export const contactLinks = [
  { label: "GitHub", value: "github.com/yourname", url: "https://github.com/yourname" },
  { label: "X (Twitter)", value: "@yourname", url: "https://x.com/yourname" },
  { label: "Email", value: "your@email.com", url: "mailto:your@email.com" },
];

export const guideContent: {
  title: string;
  intro: string;
  usage: string[];
  buttons: { icon: IconDefinition; text: string }[];
} = {
  title: "Guide",
  intro:
    "「My Room」は、3Dの部屋を舞台にしたインタラクティブなポートフォリオサイトです。\n" +
    "マウスドラッグで部屋の中を見回すことができます。",
  usage: [
    "デスク上にある一部のアイテムをクリックするとズームインします。",
    "デスク上の書類 / PCモニター / ノートPC / スマホをクリックすると、それぞれ About Me / Works / Skills / Contact の情報が表示されます。",
  ],
  buttons: [
    { icon: faScrewdriverWrench, text: "素材の配置を調整できます。" },
    { icon: faArrowsRotate, text: "視点をリセットできます。" },
    { icon: faSun, text: "昼/夜モードを切り替えられます。" },
    { icon: faVolumeHigh, text: "BGMの再生/停止を切り替えられます。" },
  ],
};


export const creditContent = {
  title: "Credit",
  intro: `本サイト(My Room)の制作に際し、使用させていただいた素材の出典を下記へ記載しています。
各素材の著作権はそれぞれの作者に帰属します。

◆ 使用させていただいた素材

・BGM：『[MOERU MUSIC](https://moerumusic.com/freebgm)』
・3Dモデル：『[Poly Pizza](https://poly.pizza/)』各種素材

▼モニター
[Monitor by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/5qZ5IaClHHw)

▼キーボード
[Keyboard by Alex Safayan [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/fOy2zvPJAj-)

▼マウス
[Computer mouse by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/6ikB7PIRVyd)

▼ノートPC
[Laptop by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/6eBS-C3E33W)

▼スマートフォン
[Cell phone by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/3oGDGMrc6rm)

▼書類
[Small Stack of Paper by Jarlan Perez [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/aiBozYlPe--)

▼オフィスチェア
[Office Chair by CMHT Oculus [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/dCEsSsJJ1Md)

▼コルクボード
[Cork Board by Jarlan Perez [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/5Ql0Sdq6fmy)

▼ポラロイド写真
[Polaroids by Jarlan Perez [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/6BgcoF0LL6y)

▼ポスター１
[Wall Art 06 by Jarlan Perez [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/1U5roiXQZAM)

▼ポスター２
[Wall Art 02 by Jarlan Perez [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/8jLn8Mvk8v2)

▼ギター
[Acoustic Guitar by Dave Edwards [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/bf6_h_1wp2D)

▼MP3プレイヤー
[MP3 player by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/1-LS9YxIN5A)

▼MIDIコントローラ
[Midi controller by Gabriel Ibias [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/155LOgjwUy2)

▼ヘッドフォン
[Headphones by J-Toastie [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/EwlPidEswV)

▼ギターアンプ
[Guitar Amp by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/3FiWjHDj0Zf)

▼ルービックキューブ
[Rubik's cube by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/fOzaoeVGlG9)

▼ペンギン
[Penguin by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/fBXvsC6pe_V)

▼アヒル
[Rubber Duck by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/9pffFcv7LSm)

▼宇宙飛行士
[Astronaut by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/dLHpzNdygsg)

▼五重塔
[Pagoda by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/1zS7ucaAd4J)

▼盆栽
[Bonsai by Don Carson [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/44XK5UHTd4Q)

▼ドッグフード
[Dog bowl by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/eA4LSFu4lj1)

▼ハンバーガー
[Cheeseburger by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/eke7qcu_FR2)

▼ポテト
[French fries by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/4hpYt9IW-1k)

▼コーヒー
[Coffee cup by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/fIuM_PW5prV)

▼スペースシャトル
[Space Shuttle by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/djxolbz_CYC)

▼自転車
[Bicycle by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/b6USSQA731J)

▼観葉植物
[House plant by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/3qh9saogdJd)

▼レコードプレーヤー
[Record player by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/4-d0cvpHjpS)

▼レコード
[Vinyl record by Poly by Google [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/a_NspNjwTYv)

▼レコードスタック
[vinyl stack 2 by TRASH - TANUKI [CC-BY]](https://creativecommons.org/licenses/by/3.0/) via [Poly Pizza](https://poly.pizza/m/7leUA3Sg4iV)`
};