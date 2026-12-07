import { create } from "zustand";

const TOAST_MS = 2600;

type UiState = {
  toast: string | null;
  menuOpen: boolean;
  /** True once the stores have loaded what the browser saved. */
  ready: boolean;
  markReady: () => void;
  showToast: (message: string) => void;
  toggleMenu: () => void;
  closeMenu: () => void;
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

/** Small shared interface state: the toast message and the phone menu. */
export const useUiStore = create<UiState>()((set) => ({
  toast: null,
  menuOpen: false,
  ready: false,
  markReady: () => set({ ready: true }),
  showToast: (message) => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => set({ toast: null }), TOAST_MS);
    set({ toast: message });
  },
  toggleMenu: () => set(({ menuOpen }) => ({ menuOpen: !menuOpen })),
  closeMenu: () => set({ menuOpen: false }),
}));
