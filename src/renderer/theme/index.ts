export { lumiTheme } from "./lumi";

export type ColorMode = "light" | "dark";

const COLOR_MODE_STORAGE_KEY = "lumi_color_mode_v1";

export function loadColorMode(): ColorMode {
  try {
    const saved = localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    /* 忽略存储异常 */
  }
  return "light";
}

export function saveColorMode(mode: ColorMode): void {
  try {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode);
  } catch {
    /* 忽略存储异常 */
  }
}
