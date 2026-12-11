"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { watchSignedInUser } from "@/lib/supabase/account";
import { useAppStore, useAppStoreApi } from "@/stores/app-store-provider";
import { accountNavItems, guestNavItems, homeHref, themeLabel } from "./model";

export const useSiteHeader = () => {
  const signedIn = useAppStore((state) => state.userId !== null);
  return { homeHref: homeHref(signedIn), signedIn };
};

export const useGuestNav = () => ({ items: guestNavItems(usePathname()) });

export const useAccountNav = () => {
  const router = useRouter();
  const pathname = usePathname();
  const email = useAppStore((state) => state.email);
  const signOut = useAppStore((state) => state.signOut);
  const menuOpen = useAppStore((state) => state.menuOpen);
  const toggleMenu = useAppStore((state) => state.toggleMenu);
  const closeMenu = useAppStore((state) => state.closeMenu);
  return {
    items: accountNavItems(pathname),
    email,
    menuOpen,
    toggleMenu,
    closeMenu,
    logout: async () => {
      closeMenu();
      await signOut();
      // Leave the workspace and drop pages the router cached while signed in.
      router.replace("/login");
      router.refresh();
    },
  };
};

export const useThemeToggle = () => {
  const theme = useAppStore((state) => state.theme);
  const cycle = useAppStore((state) => state.cycleTheme);
  return { label: themeLabel(theme), cycle };
};

export const useToast = () => useAppStore((state) => state.toast);

/**
 * Once the page is in the browser: loads the saved theme and review answers,
 * and follows Supabase sign-in changes (other tabs, expiry, sign-out).
 */
export const useStoreHydration = () => {
  const store = useAppStoreApi();
  useEffect(() => {
    store.persist.rehydrate();
    return watchSignedInUser((userId) =>
      store
        .getState()
        .followSession(userId)
        .catch((error: unknown) =>
          console.error("Could not load the account", error),
        ),
    );
  }, [store]);
};
