import { create } from "zustand";
import { FURNITURE_REGISTRY } from "../data/furniture";

/**
 * ビュー全体の状態:
 * - "overview": 部屋全体を見渡している初期状態
 * - "desk":     デスクにズームインした状態
 */
export type ViewMode = "overview" | "desk";

/** クリック可能な文字列の識別子 */
export type PanelId = "about" | "skills" | "works" | "contact" | "guide" | "credit" | "music" | null;

/** 部屋の時間帯(照明プリセット) */
export type TimeOfDay = "day" | "night";

/** 部屋の領域外(Canvas背景)の色。昼は天井照明と同じオレンジ、夜は暗い色 */
export const SCENE_BG: Record<TimeOfDay, string> = {
  day: "#db6816",
  night: "#2b2927",
};

/** デスク周りに配置している各素材の識別子 */
export type DeskItemKey =
  | "desk"
  | "chair"
  | "screen"
  | "keyboard"
  | "mouse"
  | "paper"
  | "laptop"
  | "phone";

export interface ItemTransform {
  /** ローカル座標 [x, y, z] */
  position: [number, number, number];
  /** ラジアン単位の回転 [x, y, z] */
  rotation: [number, number, number];
  /** この素材だけにかかる追加の拡大率(deskScaleと掛け算される) */
  scale: number;
}

export const DESK_ITEM_LABELS: Record<DeskItemKey, string> = {
  desk: "デスク本体",
  chair: "椅子",
  screen: "PCモニター",
  keyboard: "キーボード",
  mouse: "マウス",
  paper: "書類",
  laptop: "ノートPC",
  phone: "スマホ",
};

/** 初期配置(配置調整モードでチューニング済みの値) */
export const DEFAULT_DESK_LAYOUT: Record<DeskItemKey, ItemTransform> = {
  desk: { position: [0.5, 0, -1], rotation: [0, -3.1416, 0], scale: 1 },
  chair: { position: [-5.71, 0, -1.56], rotation: [0, -0.6981, 0], scale: 0.015 },
  screen: { position: [0.01, 0.384, -0.15], rotation: [0, 1.5708, 0], scale: 0.005 },
  keyboard: { position: [0.01, 0.39, -0.3], rotation: [0, 3.1416, 0], scale: 0.12 },
  mouse: { position: [-0.18, 0.384, -0.26], rotation: [0, 0.1745, -6.2832], scale: 0.015 },
  paper: { position: [0.26, 0.4, -0.26], rotation: [0, -1.6826, 0], scale: 1 },
  laptop: { position: [-0.28, 0.384, -0.59], rotation: [0, 1.5708, 0], scale: 0.0022 },
  phone: { position: [-0.3, 0.384, -0.36], rotation: [3.1416, 2.5307, 3.1416], scale: 0.0023 },
};

/** デスク一式全体にかける倍率の初期値 */
export const DEFAULT_DESK_SCALE = 2.5;

/** デスク以外の家具の初期配置(furniture.tsのレジストリから自動生成) */
export const DEFAULT_FURNITURE_LAYOUT: Record<string, ItemTransform> = Object.fromEntries(
  FURNITURE_REGISTRY.map((f) => [
    f.id,
    { position: [...f.defaultPosition], rotation: [...f.defaultRotation], scale: f.defaultScale },
  ])
);

function cloneLayout<K extends string>(layout: Record<K, ItemTransform>): Record<K, ItemTransform> {
  const copy = {} as Record<K, ItemTransform>;
  (Object.keys(layout) as K[]).forEach((key) => {
    copy[key] = {
      position: [...layout[key].position],
      rotation: [...layout[key].rotation],
      scale: layout[key].scale,
    };
  });
  return copy;
}

interface SceneState {
  viewMode: ViewMode;
  activePanel: PanelId;
  hoveredId: string | null;
  timeOfDay: TimeOfDay;

  /** overviewモードでのズーム進行度 (0=最大ズームアウト 〜 1=最大ズームイン)。昼モードの文字色切り替えに使用 */
  overviewZoomT: number;
  setOverviewZoomT: (t: number) => void;

  isEditMode: boolean;
  /** リセットボタン用のトークン。値が変わるたびにCameraRigの遷移を強制再実行する */
  cameraResetToken: number;
  deskScale: number;
  deskLayout: Record<DeskItemKey, ItemTransform>;
  /** デスク以外の家具(id はfurniture.tsのFurnitureConfig.idに対応) */
  furnitureLayout: Record<string, ItemTransform>;

  goToDesk: () => void;
  goToOverview: () => void;
  /** overviewへ戻しつつ、カメラの見回し位置(OrbitControlsの回転・ズーム)も初期状態に戻す */
  resetCamera: () => void;
  openPanel: (id: PanelId) => void;
  closePanel: () => void;
  setHovered: (id: string | null) => void;
  toggleTimeOfDay: () => void;
  setTimeOfDay: (t: TimeOfDay) => void;

  toggleEditMode: () => void;
  setDeskScale: (n: number) => void;
  updateDeskItem: (key: DeskItemKey, patch: Partial<ItemTransform>) => void;
  resetDeskLayout: () => void;
  updateFurnitureItem: (id: string, patch: Partial<ItemTransform>) => void;
  resetFurnitureLayout: () => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  viewMode: "overview",
  activePanel: null,
  hoveredId: null,
  timeOfDay: "day",

  overviewZoomT: 0,
  setOverviewZoomT: (t) => set({ overviewZoomT: t }),

  isEditMode: false,
  cameraResetToken: 0,
  deskScale: DEFAULT_DESK_SCALE,
  deskLayout: cloneLayout(DEFAULT_DESK_LAYOUT),
  furnitureLayout: cloneLayout(DEFAULT_FURNITURE_LAYOUT),

  goToDesk: () => set({ viewMode: "desk" }),
  goToOverview: () => set({ viewMode: "overview", activePanel: null }),
  resetCamera: () =>
    set((state) => ({
      viewMode: "overview",
      activePanel: null,
      cameraResetToken: state.cameraResetToken + 1,
    })),
  openPanel: (id) => set({ activePanel: id }),
  closePanel: () => set({ activePanel: null }),
  setHovered: (id) => set({ hoveredId: id }),
  toggleTimeOfDay: () => set({ timeOfDay: get().timeOfDay === "day" ? "night" : "day" }),
  setTimeOfDay: (t) => set({ timeOfDay: t }),

  // 配置調整モードはoverview/desk両方で使うため、viewModeは自動で切り替えない
  toggleEditMode: () => set((state) => ({ isEditMode: !state.isEditMode })),
  setDeskScale: (n) => set({ deskScale: n }),
  updateDeskItem: (key, patch) =>
    set((state) => ({
      deskLayout: {
        ...state.deskLayout,
        [key]: { ...state.deskLayout[key], ...patch },
      },
    })),
  resetDeskLayout: () =>
    set({ deskLayout: cloneLayout(DEFAULT_DESK_LAYOUT), deskScale: DEFAULT_DESK_SCALE }),
  updateFurnitureItem: (id, patch) =>
    set((state) => ({
      furnitureLayout: {
        ...state.furnitureLayout,
        [id]: { ...state.furnitureLayout[id], ...patch },
      },
    })),
  resetFurnitureLayout: () => set({ furnitureLayout: cloneLayout(DEFAULT_FURNITURE_LAYOUT) }),
}));
