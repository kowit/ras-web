import type { Slice } from "./types";

const TOAST_MS = 2600;

export type UiSlice = {
  toast: string | null;
  menuOpen: boolean;
  showToast: (message: string) => void;
  toggleMenu: () => void;
  closeMenu: () => void;
};

/** Small shared interface state: the toast message and the phone menu. */
export const createUiSlice: Slice<UiSlice> = (set) => {
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  return {
    toast: null,
    menuOpen: false,
    showToast: (message) => {
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => set({ toast: null }), TOAST_MS);
      set({ toast: message });
    },
    toggleMenu: () => set(({ menuOpen }) => ({ menuOpen: !menuOpen })),
    closeMenu: () => set({ menuOpen: false }),
  };
};
