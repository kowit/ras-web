import type { StateCreator } from "zustand";
import type { AppState } from "../app-store";

/** One slice of the app store. Slices may read and call each other through get(). */
export type Slice<T> = StateCreator<
  AppState,
  [["zustand/persist", unknown]],
  [],
  T
>;
