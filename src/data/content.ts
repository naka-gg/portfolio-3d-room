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
  intro: "本サイト(My Room)の制作に際し、使用させていただいた素材の出典を下記へ記載しています。\n" +
    "各素材の著作権はそれぞれの作者に帰属します。\n\n" +
    "◆ 使用させていただいた素材\n" +
    "・BGM: 『音楽素材MusMus』様 (https://musmus.main.jp/)\n" +
    "・フォント: Google Fonts『Anton』(https://fonts.google.com/specimen/Anton)\n" +
    "・3Dモデル: Sketchfab『Free 3D Models』(https://sketchfab.com/feed) など",
  
};