import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nextTheme, type Theme } from "@/domain/theme";
import { savedInBrowser } from "@/lib/persist";

type ThemeState = {
  theme: Theme;
  cycle: () => void;
};

/** "system" follows the device setting; light and dark override it. */
const applyTheme = (theme: Theme) => {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "system",
      cycle: () => {
        const theme = nextTheme(get().theme);
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      ...savedInBrowser("theme", ({ theme }: ThemeState) => ({ theme })),
      onRehydrateStorage: () => (state) => applyTheme(state?.theme ?? "system"),
    },
  ),
);
