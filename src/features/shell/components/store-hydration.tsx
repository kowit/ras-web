"use client";

import { useStoreHydration } from "../hooks";

/** Loads the saved demo session and projects once the page is in the browser. Renders nothing. */
export function StoreHydration() {
  useStoreHydration();
  return null;
}
