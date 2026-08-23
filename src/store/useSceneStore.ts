import { create } from "zustand";

/**
 * ビュー全体の状態:
 * - "overview": 部屋全体を見渡している初期状態
 * - "desk":     デスクにズームインした状態
 */
export type ViewMode = "overview" | "desk";

/** デスク上のクリック可能オブジェクトの識別子 */
export type PanelId = "about" | "skills" | "works" | "contact" | null;

interface SceneState {
  viewMode: ViewMode;
  activePanel: PanelId;
  hoveredId: string | null;

  goToDesk: () => void;
  goToOverview: () => void;
  openPanel: (id: PanelId) => void;
  closePanel: () => void;
  setHovered: (id: string | null) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  viewMode: "overview",
  activePanel: null,
  hoveredId: null,

  goToDesk: () => set({ viewMode: "desk" }),
  goToOverview: () => set({ viewMode: "overview", activePanel: null }),
  openPanel: (id) => set({ activePanel: id }),
  closePanel: () => set({ activePanel: null }),
  setHovered: (id) => set({ hoveredId: id }),
}));
