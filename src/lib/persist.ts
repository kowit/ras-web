import { createJSONStorage, type PersistOptions } from "zustand/middleware";

/**
 * Saves a store in the browser: the theme and a review's unsaved answers.
 * Accounts and projects live in Supabase instead (src/lib/supabase).
 * Stores load their saved state after the first render (see StoreHydration),
 * so the server and the browser draw the same first page.
 */
export const savedInBrowser = <State, Saved>(
  name: string,
  partialize: (state: State) => Saved,
): PersistOptions<State, Saved> => ({
  name: `ras-web:${name}:v1`,
  storage: createJSONStorage(() => localStorage),
  partialize,
  skipHydration: true,
});
