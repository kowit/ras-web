import { nextTheme, type Theme } from "@/domain/theme";
import type { Slice } from "./types";

export type ThemeSlice = {
  theme: Theme;
  cycleTheme: () => void;
};

/** "system" follows the device setting; light and dark override it. */
export const applyTheme = (theme: Theme) => {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
};

export const createThemeSlice: Slice<ThemeSlice> = (set, get) => ({
  theme: "system",
  cycleTheme: () => {
    const theme = nextTheme(get().theme);
    applyTheme(theme);
    set({ theme });
  },
});
