import { create } from "zustand";

/**
 * ビュー全体の状態:
 * - "overview": 部屋全体を見渡している初期状態
 * - "desk":     デスクにズームインした状態
 */
export type ViewMode = "overview" | "desk";

/** デスク上のクリック可能オブジェクトの識別子 */
export type PanelId = "about" | "skills" | "works" | "contact" | null;

/** 部屋の時間帯(照明プリセット) */
export type TimeOfDay = "day" | "night";

interface SceneState {
  viewMode: ViewMode;
  activePanel: PanelId;
  hoveredId: string | null;
  timeOfDay: TimeOfDay;

  goToDesk: () => void;
  goToOverview: () => void;
  openPanel: (id: PanelId) => void;
  closePanel: () => void;
  setHovered: (id: string | null) => void;
  toggleTimeOfDay: () => void;
  setTimeOfDay: (t: TimeOfDay) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  viewMode: "overview",
  activePanel: null,
  hoveredId: null,
  timeOfDay: "day",

  goToDesk: () => set({ viewMode: "desk" }),
  goToOverview: () => set({ viewMode: "overview", activePanel: null }),
  openPanel: (id) => set({ activePanel: id }),
  closePanel: () => set({ activePanel: null }),
  setHovered: (id) => set({ hoveredId: id }),
  toggleTimeOfDay: () => set({ timeOfDay: get().timeOfDay === "day" ? "night" : "day" }),
  setTimeOfDay: (t) => set({ timeOfDay: t }),
}));