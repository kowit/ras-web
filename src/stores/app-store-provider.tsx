"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { useStore } from "zustand";
import type { ProjectLayout } from "@/domain/layout";
import type { InitialSession } from "@/lib/supabase/rows";
import { type AppState, type AppStore, createAppStore } from "./app-store";

const AppStoreContext = createContext<AppStore | null>(null);

/** The app's only provider: gives each request, and each browser tab, its own store. */
export function AppStoreProvider({
  initial,
  projectLayout,
  children,
}: {
  initial: InitialSession;
  projectLayout: ProjectLayout;
  children: ReactNode;
}) {
  const [store] = useState(() => createAppStore(initial, projectLayout));
  return <AppStoreContext value={store}>{children}</AppStoreContext>;
}

const useAppStoreApi = (): AppStore => {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useAppStore needs AppStoreProvider above it.");
  return store;
};

/** Reads one value from the app store, like a Zustand hook. */
export const useAppStore = <T,>(selector: (state: AppState) => T): T =>
  useStore(useAppStoreApi(), selector);

/** For effects that start store work outside rendering (rehydrate, auth). */
export { useAppStoreApi };
