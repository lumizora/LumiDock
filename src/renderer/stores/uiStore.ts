import type { ThemeMode } from "@shared/ipc";
import { create } from "zustand";

interface UiState {
  themeMode: ThemeMode;
  searchQuery: string;

  hydrateThemeMode: (mode: ThemeMode) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setSearchQuery: (query: string) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  themeMode: "light",
  searchQuery: "",

  hydrateThemeMode: (mode) => set({ themeMode: mode }),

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
}));
