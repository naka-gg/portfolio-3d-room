/**
 * デスク以外の家具・小物のレジストリ。
 *
 * 新しい.glbモデルを追加したいときは:
 *   1. モデルファイルを public/models/ に置く
 *   2. この配列に1件追加する(id, label, path, 初期position/rotation/scale)
 * これだけで、3Dシーンに表示され、「🛠 配置調整」モードでも
 * 自動的に調整対象として一覧に出るようになります。
 *
 * recolor: 常時、指定したマテリアル名の色を変更したいときに指定
 *          (例: 布地の"carpet"マテリアルをオレンジに)
 * nightGlow: 夜間モードのときだけ、指定したマテリアル名のパーツを
 *            発光させたいときに指定(例: ランプの傘だけ点灯させる)
 *
 * 初期値(position/rotation/scale)は目安です。配置調整モードで
 * 実際に見ながら調整してください。
 */
export interface FurnitureConfig {
  /** 一意なID(store内のキーにもなる) */
  id: string;
  /** 配置調整モードのタブに表示される名前 */
  label: string;
  /** public/models/ 以下のパス */
  path: string;
  defaultPosition: [number, number, number];
  defaultRotation: [number, number, number];
  defaultScale: number;
  recolor?: Record<string, string>;
  nightGlow?: { materialNames: string[]; color?: string; intensity?: number };
  autoFit?: boolean;
}

export const FURNITURE_REGISTRY: FurnitureConfig[] = [
  {
    id: "bed",
    label: "ベッド",
    path: "/models/bedSingle.glb",
    defaultPosition: [-4.12, 0, 0.44],
    defaultRotation: [0, 0, 0],
    defaultScale: 3,
    // 布団カバー・枕の"carpet"マテリアルを、天井照明と同じオレンジに変更
    recolor: { carpet: "#f1845c" },
  },
  {
    id: "cabinet",
    label: "キャビネット",
    path: "/models/cabinetBedDrawerTable.glb",
    defaultPosition: [-1.12, 0, -2.47],
    defaultRotation: [0, 0, 0],
    defaultScale: 2,
  },
  {
    id: "table lamp",
    label: "テーブルランプ",
    path: "/models/lampSquareTable.glb",
    defaultPosition: [-0.99, 0.53, -2.55],
    defaultRotation: [0, 0, 0],
    defaultScale: 2,
    // ランプの傘("lamp"マテリアル)だけを夜間発光させる(支柱の"metal"は対象外)
    nightGlow: { materialNames: ["lamp"], color: "#e6aa56", intensity: 1.4 },
  },
  {
    id: "headphone",
    label: "ヘッドフォン",
    path: "/models/Headphones.glb",
    defaultPosition: [-1.9, 0.82, 0.02],
    defaultRotation: [-0.349, -1.5708, 1.1345],
    defaultScale: 0.3,
  },
  {
    id: "guitar",
    label: "ギター",
    path: "/models/Acoustic Guitar.glb",
    defaultPosition: [-2.4, 0, 1.34],
    defaultRotation: [0, 1.5708, 0],
    defaultScale: 0.04,
  },
  {
    id: "wall_corkboard",
    label: "コルクボード",
    path: "/models/Wall Corkboard.glb",
    defaultPosition: [-2.94, 2.24, -1.4],
    defaultRotation: [0, 0, 0],
    defaultScale: 0.8,
  },
  {
    id: "wall_art_01",
    label: "壁画1",
    path: "/models/Wall Art 01.glb",
    defaultPosition: [-2.96, 2, -0.2],
    defaultRotation: [3.1416, -1.5708, 0],
    defaultScale: 0.8,
  },
  {
    id: "wall_art_02",
    label: "壁画2",
    path: "/models/Wall Art 02.glb",
    defaultPosition: [-2.96, 2, 0.4],
    defaultRotation: [3.1416, -1.5708, 0],
    defaultScale: 0.8,
  },
  {
    id: "polaroids",
    label: "ポラロイド",
    path: "/models/Polaroids.glb",
    defaultPosition: [2.26, 1.94, -2.96],
    defaultRotation: [0, -1.5708, 0],
    defaultScale: 0.55,
  },
  {
    id: "midi_controller",
    label: "MIDIコントローラ",
    path: "/models/Midi controller.glb",
    defaultPosition: [-1.7, 0.76, -0.4],
    defaultRotation: [0, 1.2217, 0],
    defaultScale: 0.005,
  },
  {
    id: "mp3_player",
    label: "MP3プレイヤー",
    path: "/models/MP3 player.glb",
    defaultPosition: [-1.9, 0.6, 0.08],
    defaultRotation: [0, 1.9199, 0],
    defaultScale: 0.005,
  },
  {
    id: "bookcase",
    label: "本棚",
    path: "/models/bookcaseOpen.glb",
    defaultPosition: [-2.3, 0, 2.38],
    defaultRotation: [0, 1.5708, 0],
    defaultScale: 2.5,
  },
  {
    id: "pottedPlant",
    label: "植木鉢",
    path: "/models/pottedPlant.glb",
    defaultPosition: [2.02, 2.56, -2.88],
    defaultRotation: [0, -1.0472, 0],
    defaultScale: 0.8,
  },
  {
    id: "plantSmall1",
    label: "小さな植物",
    path: "/models/plantSmall1.glb",
    defaultPosition: [2.28, 2.58, -2.9],
    defaultRotation: [0, 1.9199, 0],
    defaultScale: 2,
  },
  {
    id: "plantSmall2",
    label: "小さな植物2",
    path: "/models/plantSmall2.glb",
    defaultPosition: [1.76, 2.58, -2.9],
    defaultRotation: [0, 1.9199, 0],
    defaultScale: 2,
  },
  {
    id: "plantSmall3",
    label: "小さな植物3",
    path: "/models/plantSmall3.glb",
    defaultPosition: [1.52, 2.58, -2.9],
    defaultRotation: [0, 1.9199, 0],
    defaultScale: 2,
  },
  {
    id: "lampRoundFloor",
    label: "フロアランプ",
    path: "/models/lampRoundFloor.glb",
    defaultPosition: [-2.46, 0, 2.6],
    defaultRotation: [0, 3.1416, 0],
    defaultScale: 2.3,
    // table lampと同じ命名規則の想定("lamp"マテリアル)。もし傘以外が
    // 光ってしまう/傘が光らない場合は、このmaterialNamesを調整してください。
    nightGlow: { materialNames: ["lamp"], color: "#e6aa56", intensity: 1.4 },
  },
  {
    id: "radio",
    label: "ラジオ",
    path: "/models/Radio.glb",
    defaultPosition: [-3.24, 1.56, 2.08],
    defaultRotation: [0, 1.8326, 0],
    defaultScale: 0.2,
  },
  {
    id: "guitarAmp",
    label: "ギターアンプ",
    path: "/models/Guitar Amp.glb",
    defaultPosition: [-1.94, 0.4, 2.34],
    defaultRotation: [0, 1.7454, 0],
    defaultScale: 0.0024,
  },
  {
    id: "books",
    label: "本",
    path: "/models/Books.glb",
    defaultPosition: [-3.32, 1.52, 1.92],
    defaultRotation: [0, 1.6581, 0],
    defaultScale: 2.2,
  },
  {
    id: "books2",
    label: "本2",
    path: "/models/Books2.glb",
    defaultPosition: [-4.58, 0.36, 2.18],
    defaultRotation: [0, -1.4835, 1.5708],
    defaultScale: 2.2,
  },
  {
    id: "globe",
    label: "地球儀",
    path: "/models/Globe.glb",
    defaultPosition: [-2.6, 0.92, 1.86],
    defaultRotation: [0, 1.0472, 0],
    defaultScale: 1.8,
  },
  {
    id: "alarm",
    label: "アラーム",
    path: "/models/Alarm.glb",
    defaultPosition: [-2.7, 1.12, -2.76],
    defaultRotation: [0, 0.2618, 0],
    defaultScale: 1.4,
  },
  {
    id: "rubiksCube",
    label: "ルービックキューブ",
    path: "/models/Rubik's cube.glb",
    defaultPosition: [1.02, 1.04, -2.82],
    defaultRotation: [6.2832, 5.4978, -4.7124],
    defaultScale: 0.002,
  },
  {
    id: "penguin",
    label: "ペンギン",
    path: "/models/Penguin.glb",
    defaultPosition: [2.36, 1.22, -2.72],
    defaultRotation: [0, -0.1744, 0],
    defaultScale: 0.003,
  },
  {
    id: "rubberDuck",
    label: "アヒル",
    path: "/models/Rubber Duck.glb",
    defaultPosition: [0.64, 0.96, -2.6],
    defaultRotation: [0, 1.1345, 0],
    defaultScale: 0.033,
  },
  {
    id: "astronaut",
    label: "宇宙飛行士",
    path: "/models/Astronaut.glb",
    defaultPosition: [-4.02, 0.94, 1.56],
    defaultRotation: [0, 1.2218, 0],
    defaultScale: 0.08,
  },
  {
    id: "WindowSlide",
    label: "窓",
    path: "/models/Window Blinds.glb",
    defaultPosition: [-2, 2.4, -2.92],
    defaultRotation: [0, 3.1417, 0],
    defaultScale: 0.65,
  },
  {
    id: "WindowSlide2",
    label: "窓2",
    path: "/models/Window Blinds2.glb",
    defaultPosition: [-0.5, 2.4, -2.92],
    defaultRotation: [0, 3.1417, 0],
    defaultScale: 0.65,
  },
  {
    id: "Bonsai",
    label: "盆栽",
    path: "/models/Bonsai.glb",
    defaultPosition: [2.68, 1.18, -2.78],
    defaultRotation: [0, 2.4436, 0],
    defaultScale: 0.22,
  },
  {
    id: "Dango",
    label: "団子",
    path: "/models/Dango.glb",
    defaultPosition: [2.6, 0.98, -2.56],
    defaultRotation: [0, 2.7054, 0],
    defaultScale: 0.25,
  },
  {
    id: "Pagoda",
    label: "五重塔",
    path: "/models/Pagoda.glb",
    defaultPosition: [0.72, 0.96, -2.84],
    defaultRotation: [0, 0.96, 0],
    defaultScale: 0.01,
  },
  {
    id: "pug",
    label: "犬",
    path: "/models/Pug.glb",
    defaultPosition: [1.94, 0, 1.64],
    defaultRotation: [0, -0.5236, 0],
    defaultScale: 0.22,
  },
  {
    id: "bone",
    label: "骨",
    path: "/models/Bone.glb",
    defaultPosition: [2.58, 0.04, 1.32],
    defaultRotation: [1.5708, 0, 0.5236],
    defaultScale: 0.4,
  },
  {
    id: "dog_bowl",
    label: "ドッグフード",
    path: "/models/Dog bowl.glb",
    defaultPosition: [1.6, 0, 2.06],
    defaultRotation: [0, 0, 0],
    // このモデルは原点が形状から大きく離れているためautoFitで自動補正
    autoFit: true,
    defaultScale: 0.0000007,
  },
  {
    id: "burger",
    label: "ハンバーガー",
    path: "/models/burger.glb",
    defaultPosition: [2.38, 0.96, -0.7],
    defaultRotation: [0, 0.96, 0],
    defaultScale: 0.035,
  },
  {
    id: "French fries",
    label: "ポテト",
    path: "/models/French fries.glb",
    defaultPosition: [2.6, 0.98, -0.82],
    defaultRotation: [-1.4835, 0, 1.0472],
    defaultScale: 0.15,
  },
  {
    id: "Coffee cup",
    label: "コーヒー",
    path: "/models/Coffee cup.glb",
    defaultPosition: [2.18, 1.1, -0.82],
    defaultRotation: [0, 0, 0],
    defaultScale: 0.2,
  },
  {
    id: "T-Shirts",
    label: "Tシャツ",
    path: "/models/T-Shirts.glb",
    defaultPosition: [-3.6, 0.82, 0],
    defaultRotation: [0, -1.3963, 0],
    defaultScale: 0.45,
  },
  {
    id: "Space Shuttle",
    label: "スペースシャトル",
    path: "/models/Space Shuttle.glb",
    defaultPosition: [-4.24, 1.16, 1.6],
    defaultRotation: [0, 1.7453, 0],
    defaultScale: 0.01,
  },
  {
    id: "Lighthouse",
    label: "灯台",
    path: "/models/Lighthouse.glb",
    defaultPosition: [-3.9, 0.96, 2.14],
    defaultRotation: [0, 1.2217, 0],
    defaultScale: 0.024,
  },
  {
    id: "Windmill",
    label: "風車",
    path: "/models/Windmill.glb",
    defaultPosition: [-3.82, 1.76, 1.58],
    defaultRotation: [0, 0.6981, 0],
    defaultScale: 0.03,
  },
  {
    id: "Bicycle",
    label: "自転車",
    path: "/models/Bicycle orange.glb",
    defaultPosition: [-2.62, 2.28, 2.16],
    defaultRotation: [0, 2.0944, 0],
    defaultScale: 0.0003,
  },
  {
    id: "Jeep",
    label: "ジープ",
    path: "/models/jeep orange.glb",
    defaultPosition: [-3.54, 2.26, 1.88],
    defaultRotation: [0, 1.5707, 0],
    defaultScale: 0.3,
  },
  {
    id: "Coffee Machine",
    label: "コーヒーマシン",
    path: "/models/Coffee Machine.glb",
    defaultPosition: [-2.6, 2.08, 1.6],
    defaultRotation: [0, 1.5708, 0],
    defaultScale: 0.25,
  },
  {
    id: "House plant",
    label: "観葉植物",
    path: "/models/House plant.glb",
    defaultPosition: [-2.54, 0.32, 1.64],
    defaultRotation: [0, 1.658, 0],
    defaultScale: 0.09,
  },
  {
    id: "Humidifier",
    label: "加湿器",
    path: "/models/Humidifier.glb",
    defaultPosition: [-3.74, 0, 2.84],
    defaultRotation: [0, -0.5237, 0],
    // このモデルは原点が形状から大きく離れているためautoFitで自動補正
    autoFit: true,
    defaultScale: 0.00002,
  },
  {
    id: "Fish Tank",
    label: "水槽",
    path: "/models/Fish Tank.glb",
    defaultPosition: [-4.6, 1.54, 1.86],
    defaultRotation: [0, 3.1415, 0],
    defaultScale: 0.29,
  },
  {
    id: "Fish",
    label: "魚",
    path: "/models/Fish.glb",
    defaultPosition: [-4.52, 1.76, 2.02],
    defaultRotation: [0, -0.1746, 0],
    defaultScale: 0.025,
  },
  {
    id: "Fish2",
    label: "魚2",
    path: "/models/Fish2.glb",
    defaultPosition: [-4.56, 1.7, 1.86],
    defaultRotation: [0, 0.2617, 0],
    defaultScale: 0.018,
  },
  {
    id: "Seahorse",
    label: "タツノコ",
    path: "/models/Seahorse.glb",
    defaultPosition: [-4.54, 1.6, 1.62],
    defaultRotation: [0, 0.2617, 0],
    defaultScale: 0.022,
  },
  {
    id: "Water Cooler",
    label: "ウォーターサーバー",
    path: "/models/Water Cooler.glb",
    defaultPosition: [-3.6, 0, -2.86],
    defaultRotation: [0, -1.5709, 0],
    defaultScale: 0.5,
  },
  {
    id: "Frog",
    label: "カエル",
    path: "/models/Frog orange.glb",
    defaultPosition: [-4.74, 0.94, 1.66],
    defaultRotation: [0, 1.2216, 0],
    defaultScale: 0.05,
  },
];
