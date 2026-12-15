import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SceneKey } from "@/constants/scenes";

export type Theme = "night" | "dawn";

interface UiState {
  theme: Theme;
  soundEnabled: boolean;
  rainEnabled: boolean;
  activeScene: SceneKey | null;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  toggleRain: () => void;
  openScene: (scene: SceneKey) => void;
  closeScene: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: "night",
      soundEnabled: true,
      rainEnabled: true,
      activeScene: null,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "night" ? "dawn" : "night" })),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleRain: () => set((state) => ({ rainEnabled: !state.rainEnabled })),
      openScene: (activeScene) => set({ activeScene }),
      closeScene: () => set({ activeScene: null }),
    }),
    {
      name: "namiya-ui-v1",
      skipHydration: true,
      partialize: (state) => ({
        theme: state.theme,
        soundEnabled: state.soundEnabled,
        rainEnabled: state.rainEnabled,
      }),
    },
  ),
);
