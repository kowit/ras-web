"use client";

import { useStoreHydration } from "../hooks";

/** Loads saved settings and follows Supabase sign-in changes once the page is in the browser. Renders nothing. */
export function StoreHydration() {
  useStoreHydration();
  return null;
}
