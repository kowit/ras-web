import { PROJECT_LAYOUT_COOKIE, type ProjectLayout } from "@/domain/layout";
import { saveSetting } from "@/lib/cookies";
import type { Slice } from "./types";

const TOAST_MS = 2600;

export type UiSlice = {
  toast: string | null;
  projectLayout: ProjectLayout;
  setProjectLayout: (layout: ProjectLayout) => void;
  menuOpen: boolean;
  showToast: (message: string) => void;
  toggleMenu: () => void;
  closeMenu: () => void;
};

/** Small shared interface state: the toast, the phone menu and the library layout. */
export const createUiSlice: Slice<UiSlice> = (set) => {
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  return {
    toast: null,
    menuOpen: false,
    projectLayout: "grid",
    setProjectLayout: (projectLayout) => {
      saveSetting(PROJECT_LAYOUT_COOKIE, projectLayout);
      set({ projectLayout });
    },
    showToast: (message) => {
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => set({ toast: null }), TOAST_MS);
      set({ toast: message });
    },
    toggleMenu: () => set(({ menuOpen }) => ({ menuOpen: !menuOpen })),
    closeMenu: () => set({ menuOpen: false }),
  };
};
