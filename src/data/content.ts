import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  // faScrewdriverWrench, // 配置調整モードは管理者専用のため非表示
  faArrowsRotate, faSun, faVolumeHigh, faMobileScreenButton, faCube,
} from "@fortawesome/free-solid-svg-icons";
import {
  faHtml5, faCss3Alt, faJs, faTypescript, faReact,
} from "@fortawesome/free-brands-svg-icons";

export const aboutMe = {
  name: "Your Name",
  intro:
    "はじめまして。ITエンジニア志望の一般人です。\n" +
    "　GitHub: [https://github.com/naka-gg](https://github.com/naka-gg)\n" +
    "\n" +
    "プログラミングやソフトウェアエンジニアリングについては、実務未経験の初学者ですが、現在独学での学習を進めています。 \n" +
    "\n" +
    "積極的に学習して実践的なスキルを習得し、エンジニア職へ転職することを当面の目標としています。",
  // history: [
  //   { period: "20XX - 20XX", text: "◯◯大学 情報工学科 卒業" },
  //   { period: "20XX - 現在", text: "◯◯株式会社にてWebフロントエンド開発に従事" },
  //   { period: "20XX -", text: "個人開発でReact Three Fiberを用いた作品制作を開始" },
  // ],
  // strengths: [
  //   "デザインの意図を汲んだピクセルパーフェクトな実装力",
  //   "Three.js / R3Fを用いたインタラクティブ表現の設計・実装",
  //   "パフォーマンスを意識したコンポーネント設計",
  // ],
};

export const skillList: { name: string; icon: IconDefinition }[] = [
  { name: "HTML", icon: faHtml5 },
  { name: "CSS", icon: faCss3Alt },
  { name: "JavaScript", icon: faJs },
  { name: "TypeScript", icon: faTypescript },
  { name: "React", icon: faReact },
  { name: "React Native", icon: faMobileScreenButton },
  { name: "Three.js", icon: faCube },
];

export interface WorkItem {
  title: string;
  description: string;
  tags: string[];
  url?: string;
}

export const works: WorkItem[] = [
  {
    title: "My Room",
    description: "React Three Fiberを用いたインタラクティブなポートフォリオ紹介サイト。",
    tags: ["React Three Fiber", "Three.js"],
    url: "https://naka-gg-room.vercel.app/",
  },
  {
    title: "mogmon",
    description: "React Nativeで開発した育成ゲームアプリ。(公開に向け準備中)",
    tags: ["React Native"],
    // url: "https://example.com",
  },
  // {
  //   title: "Work Sample",
  //   description: "React + TypeScriptで制作したWebアプリ。状態管理にはZustandを採用。",
  //   tags: ["React", "TypeScript", "Zustand"],
  //   url: "https://example.com",
  // },
];

export const contactLinks = [
  { label: "GitHub", value: "https://github.com/naka-gg", url: "https://github.com/naka-gg" },
  { label: "X (Twitter)", value: "Coming soon…", },
  { label: "Email", value: "Coming soon…", },
];

export const guideContent: {
  title: string;
  intro: string;
  usage: string[];
  buttons: { icon: IconDefinition; text: string }[];
} = {
  title: "Guide",
  intro:
    "「My Room」は、3Dの部屋を舞台にしたインタラクティブなポートフォリオサイトです。\n",
  usage: [
    "マウス操作（スマホ・タブレットではドラッグ／ピンチ操作）で部屋の中を見回したり、ズームすることができます。",
    "デスク上の一部アイテムをクリック（タップ）すると自動ズームインします。",
    "デスク上のアイテムと各種メニュー項目は、下記のように連動しています。",
    "　書類 ⇔ About Me",
    "　PCモニター ⇔ Works",
    "　ノートPC ⇔ Skills",
    "　スマートフォン ⇔ Contact",
    "その他にも、部屋内の下記アイテムが各種項目に連動しています。",
    "　コルクボード ⇔ Guide",
    "　ポスター ⇔ Credit",
    "　楽器、レコード類 ⇔ Music",
  ],
  buttons: [
    // 配置調整モードは管理者専用のため、ユーザー向けGuideからは非表示
    // { icon: faScrewdriverWrench, text: "素材の配置を調整できます。" },
    { icon: faArrowsRotate, text: "視点をリセットできます。" },
    { icon: faSun, text: "昼/夜モードを切り替えられます。" },
    { icon: faVolumeHigh, text: "BGMの再生/停止を切り替えられます。" },
  ],
};


export const creditContent = {
  title: "Credit",
  intro: `本サイト(My Room)の制作に際し、使用させていただいた素材の出典を下記へ記載しています。
各素材の著作権はそれぞれの作者に帰属します。

▼使用させていただいた素材
・BGM：『[MOERU MUSIC](https://moerumusic.com/freebgm)』
・3Dモデル：『[Poly Pizza](https://poly.pizza/)』各種素材
・フォント：『[Google Fonts](https://fonts.google.com/)』各種素材
・アイコン：『[Font Awesome Free](https://fontawesome.com/)』

(※詳細は [README](https://github.com/naka-gg/portfolio-3d-room#クレジット) に記載。クレジット表記不要な素材は省略)`
};