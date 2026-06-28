import { create } from "zustand";

export type CanvasViewMode = "3d" | "flow" | "split";

interface UIState {
  sidebarCollapsed: boolean;
  canvasViewMode: CanvasViewMode;
  toggleSidebar: () => void;
  setCanvasViewMode: (m: CanvasViewMode) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  canvasViewMode: "3d",
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setCanvasViewMode: (m) => set({ canvasViewMode: m }),
}));
