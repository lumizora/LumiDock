import type { ThemeMode } from "@shared/ipc";
import { create } from "zustand";

interface UiState {
  themeMode: ThemeMode;
  searchQuery: string;
  inspectorAutoTail: boolean;

  hydrateThemeMode: (mode: ThemeMode) => void;
  hydrateInspectorAutoTail: (autoTail: boolean) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setSearchQuery: (query: string) => void;
  setInspectorAutoTail: (autoTail: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  themeMode: "light",
  searchQuery: "",
  inspectorAutoTail: true,

  hydrateThemeMode: (mode) => set({ themeMode: mode }),

  hydrateInspectorAutoTail: (autoTail) => set({ inspectorAutoTail: autoTail }),

  setThemeMode: (mode) => {
    set({ themeMode: mode });
    void window.commands.storageSetThemeMode(mode);
  },

  toggleThemeMode: () => {
    const next: ThemeMode = get().themeMode === "light" ? "dark" : "light";
    set({ themeMode: next });
    void window.commands.storageSetThemeMode(next);
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setInspectorAutoTail: (autoTail) => {
    set({ inspectorAutoTail: autoTail });
    void window.commands.storageSetInspectorAutoTail(autoTail);
  },
}));
