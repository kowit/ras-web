import { createClient } from "./client";
import type { UserRow } from "./rows";

export type User = UserRow;

/** The screen shows only "Login failed" or "Register failed"; the reason goes to the console. */
const reportAuthError = (action: string, error: { message: string } | null) => {
  if (error) console.error(`${action} failed: ${error.message}`);
};

/** Each returns the signed-in user's id, or null when it failed. */

/** Register: makes the account and signs in (email confirmation is off). */
export const signUp = async (
  email: string,
  password: string,
): Promise<string | null> => {
  const { data, error } = await createClient().auth.signUp({ email, password });
  reportAuthError("Register", error);
  return error ? null : (data.session?.user.id ?? null);
};

export const signIn = async (
  email: string,
  password: string,
): Promise<string | null> => {
  const { data, error } = await createClient().auth.signInWithPassword({
    email,
    password,
  });
  reportAuthError("Login", error);
  return error ? null : data.user.id;
};

export const signOut = async (): Promise<void> => {
  await createClient().auth.signOut();
};

export const changePassword = async (password: string): Promise<boolean> => {
  const { error } = await createClient().auth.updateUser({ password });
  return !error;
};

/**
 * Asks Supabase to change the login email. Supabase may first send a
 * confirmation link; public.users follows once the change goes through.
 */
export const changeEmail = async (email: string): Promise<boolean> => {
  const { error } = await createClient().auth.updateUser({ email });
  return !error;
};

export const fetchUser = async (userId: string): Promise<User | null> => {
  const { data, error } = await createClient()
    .from("users")
    .select("username, email")
    .eq("id", userId)
    .maybeSingle<UserRow>();
  if (error) throw error;
  return data;
};

/** Calls back with the signed-in user's id (or null) now and on every change. */
export const watchSignedInUser = (
  onChange: (userId: string | null) => void,
): (() => void) => {
  const { data } = createClient().auth.onAuthStateChange((_event, session) => {
    // Supabase calls must not run inside this callback, so hand off first.
    setTimeout(() => onChange(session?.user.id ?? null), 0);
  });
  return () => data.subscription.unsubscribe();
};
