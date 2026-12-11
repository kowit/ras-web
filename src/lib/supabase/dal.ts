import { redirect } from "next/navigation";
import { cache } from "react";
import {
  type InitialSession,
  PROJECT_COLUMNS,
  type ProjectRow,
  toProject,
  toSyncedAt,
} from "./rows";
import { createClient } from "./server";

/**
 * The data access layer: the server's own check of who is signed in.
 * Each function runs once per request (React cache), however many callers.
 */

/** The signed-in user's id, verified from the token, or null. */
export const currentUserId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
});

/** For workspace pages: sends visitors to Login. The proxy usually does this first. */
export const verifySession = cache(async (): Promise<string> => {
  const userId = await currentUserId();
  if (!userId) redirect("/login");
  return userId;
});

/** What the browser store starts with, so the first paint already shows the user. */
export const loadInitialSession = cache(async (): Promise<InitialSession> => {
  const userId = await currentUserId();
  if (!userId) return { user: null, projects: [], syncedAt: {} };

  const supabase = await createClient();
  const [user, projects] = await Promise.all([
    supabase.from("users").select("email").eq("id", userId).maybeSingle(),
    supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .order("created_at", { ascending: false })
      .returns<ProjectRow[]>(),
  ]);
  const rows = projects.data ?? [];
  return {
    user: { userId, email: user.data?.email ?? "" },
    projects: rows.map(toProject),
    syncedAt: toSyncedAt(rows),
  };
});
