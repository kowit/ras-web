import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { createClient } from "./client";

/** A change to one of the user's projects, seen by Supabase Realtime. */
export type ProjectChange = {
  projectId: string;
  /** The project's updated_at after the change, when the event carries it. */
  updatedAt: string | null;
  deleted: boolean;
};

type Row = Record<string, unknown>;

const text = (value: unknown): string | null =>
  typeof value === "string" ? value : null;

const fromProjects = (
  payload: RealtimePostgresChangesPayload<Row>,
): ProjectChange | null => {
  const row: Partial<Row> =
    payload.eventType === "DELETE" ? payload.old : payload.new;
  const projectId = text(row.id);
  return projectId
    ? {
        projectId,
        updatedAt: text(row.updated_at),
        deleted: payload.eventType === "DELETE",
      }
    : null;
};

const fromModules = (
  payload: RealtimePostgresChangesPayload<Row>,
): ProjectChange | null => {
  const projectId = text((payload.new as Partial<Row>).project_id);
  return projectId ? { projectId, updatedAt: null, deleted: false } : null;
};

/**
 * Follows the signed-in user's projects so other tabs and devices show changes
 * live. Row level security limits events to the user's own rows. Every save
 * through public.save_review also touches the project row, so changes to
 * modules and answers arrive through it too; module rows are watched as well
 * for inserts and updates. Returns the function that stops watching.
 */
export const watchProjects = (
  userId: string,
  onChange: (change: ProjectChange) => void,
): (() => void) => {
  const supabase = createClient();
  const forward =
    (
      read: (
        payload: RealtimePostgresChangesPayload<Row>,
      ) => ProjectChange | null,
    ) =>
    (payload: RealtimePostgresChangesPayload<Row>) => {
      const change = read(payload);
      if (change) onChange(change);
    };
  const join = () =>
    supabase
      .channel(`projects:${userId}:${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "projects",
          filter: `owner_id=eq.${userId}`,
        },
        forward(fromProjects),
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "project_modules" },
        forward(fromModules),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "project_modules" },
        forward(fromModules),
      )
      .subscribe();

  // Join only once the user's token is on the realtime connection: a channel
  // joined with the bare publishable key receives no rows under RLS, even
  // after the token arrives.
  let stopped = false;
  let channel: ReturnType<typeof join> | null = null;
  supabase.auth
    .getSession()
    .then(({ data }) => supabase.realtime.setAuth(data.session?.access_token))
    .then(() => {
      if (!stopped) channel = join();
    })
    .catch((error: unknown) =>
      console.error("Could not start live updates", error),
    );
  return () => {
    stopped = true;
    if (channel) supabase.removeChannel(channel);
  };
};
