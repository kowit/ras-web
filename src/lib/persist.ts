import { createJSONStorage, type PersistOptions } from "zustand/middleware";

/**
 * Saves a store in the browser so a refresh keeps the demo's fake session and
 * projects. There is still no API: clearing site data resets everything.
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
