import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

/** Supabase client for Client Components and hooks. Keeps its session in cookies. */
export const createClient = () => {
  const { url, publishableKey } = supabaseEnv();
  return createBrowserClient(url, publishableKey);
};
