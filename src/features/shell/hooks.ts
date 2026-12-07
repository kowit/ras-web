"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProjectsStore } from "@/stores/projects-store";
import { useReviewStore } from "@/stores/review-store";
import { useSessionStore } from "@/stores/session-store";
import { useThemeStore } from "@/stores/theme-store";
import { useUiStore } from "@/stores/ui-store";
import { accountNavItems, guestNavItems, homeHref, themeLabel } from "./model";

export const useSiteHeader = () => {
  const signedIn = useSessionStore((state) => state.username !== null);
  return { homeHref: homeHref(signedIn), signedIn };
};

export const useGuestNav = () => ({ items: guestNavItems(usePathname()) });

export const useAccountNav = () => {
  const router = useRouter();
  const pathname = usePathname();
  const username = useSessionStore((state) => state.username);
  const signOut = useSessionStore((state) => state.signOut);
  const menuOpen = useUiStore((state) => state.menuOpen);
  const toggleMenu = useUiStore((state) => state.toggleMenu);
  const closeMenu = useUiStore((state) => state.closeMenu);
  return {
    items: accountNavItems(pathname),
    username,
    menuOpen,
    toggleMenu,
    closeMenu,
    logout: () => {
      closeMenu();
      signOut();
      router.push("/login");
    },
  };
};

export const useThemeToggle = () => {
  const theme = useThemeStore((state) => state.theme);
  const cycle = useThemeStore((state) => state.cycle);
  return { label: themeLabel(theme), cycle };
};

export const useToast = () => useUiStore((state) => state.toast);

export const useStoreHydration = () => {
  const markReady = useUiStore((state) => state.markReady);
  useEffect(() => {
    Promise.all([
      useSessionStore.persist.rehydrate(),
      useProjectsStore.persist.rehydrate(),
      useReviewStore.persist.rehydrate(),
      useThemeStore.persist.rehydrate(),
    ]).then(markReady);
  }, [markReady]);
};
