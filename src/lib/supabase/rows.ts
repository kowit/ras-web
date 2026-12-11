import type { Draft, ModuleResult, Project } from "@/domain/projects";

/** A row of public.projects, as Supabase returns it. */
export type ProjectRow = {
  id: string;
  name: string;
  status: Project["status"];
  score: number | null;
  modules: ModuleResult[];
  draft: Draft | null;
  created_at?: string;
};

/** A row of public.users: one per auth user. */
/** `username` always equals `email`: people sign in with their email. */
export type UserRow = { username: string; email: string };

export type SignedInUser = { userId: string; email: string };

/** The server's view of the session, handed to the browser store once. */
export type InitialSession = { user: SignedInUser | null; projects: Project[] };

export const PROJECT_COLUMNS = "id, name, status, score, modules, draft";

export const toProject = (row: ProjectRow): Project => ({
  id: row.id,
  name: row.name,
  status: row.status,
  score: row.score,
  modules: row.modules,
  draft: row.draft,
});

export const toProjectRow = (project: Project): ProjectRow => ({
  id: project.id,
  name: project.name,
  status: project.status,
  score: project.score,
  modules: project.modules,
  draft: project.draft,
});

/**
 * Rows for the sample projects a new account starts with. They are stamped a
 * second apart so the newest-first library keeps the samples' order, and
 * Supabase gives them their ids.
 */
export const toSampleRows = (
  projects: Project[],
  now: number,
): Omit<ProjectRow, "id">[] =>
  projects.map((project, index) => {
    const { id: _sampleId, ...row } = toProjectRow(project);
    return { ...row, created_at: new Date(now - index * 1000).toISOString() };
  });
