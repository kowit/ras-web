"use server";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  type PasswordChange,
  type PasswordChangeResult,
  runPasswordChange,
} from "@/domain/account";
import { verifySession } from "./dal";
import { supabaseEnv } from "./env";
import { createClient } from "./server";

/**
 * Checks a password by signing in on a separate client that keeps nothing:
 * the user's session cookies are never touched, and the extra session it
 * opens is closed again at once.
 */
const isPassword = async (email: string, password: string) => {
  const { url, publishableKey } = supabaseEnv();
  const probe = createSupabaseClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { error } = await probe.auth.signInWithPassword({ email, password });
  if (error) return false;
  await probe.auth.signOut({ scope: "local" });
  return true;
};

/** Change password, as the current app does: only with the right current password. */
export async function changePasswordAction(
  change: PasswordChange,
): Promise<PasswordChangeResult> {
  await verifySession();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  return runPasswordChange(change, {
    checkCurrent: (password) =>
      email ? isPassword(email, password) : Promise.resolve(false),
    update: async (password) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) console.error(`Change password failed: ${error.message}`);
      return error?.message ?? null;
    },
  });
}
