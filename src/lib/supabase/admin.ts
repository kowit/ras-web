import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

/**
 * Server-only Supabase client with the secret key (SUPABASE_SECRET_KEY). It
 * bypasses row level security, so callers must have checked the session and
 * the project's owner first; the review actions do. The key has no
 * NEXT_PUBLIC_ prefix, so Next.js never puts it in browser code.
 * Returns null while the key is not set, and the review actions then save
 * with the signed-in user's session instead.
 */
export const createAdminClient = () => {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) return null;
  return createSupabaseClient(supabaseEnv().url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};
