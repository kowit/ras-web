import type { Project } from "@/domain/projects";
import { createClient } from "./client";
import { PROJECT_COLUMNS, type ProjectRow, toProject } from "./rows";

/**
 * The browser's reads and its two direct writes (create, rename). Review
 * results are saved only by the server: see review-actions.ts.
 */

export type ProjectRecord = { project: Project; updatedAt: string };

const toRecord = (row: ProjectRow): ProjectRecord => ({
  project: toProject(row),
  updatedAt: row.updated_at,
});

/** The signed-in user's projects, newest first. RLS limits the rows to theirs. */
export const fetchProjectRecords = async (): Promise<ProjectRecord[]> => {
  const { data, error } = await createClient()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .order("created_at", { ascending: false })
    .returns<ProjectRow[]>();
  if (error) throw error;
  return data.map(toRecord);
};

export const fetchProjects = async (): Promise<Project[]> =>
  (await fetchProjectRecords()).map((record) => record.project);

/** One project as the database holds it now, or null when it is gone. */
export const fetchProjectRecord = async (
  id: string,
): Promise<ProjectRecord | null> => {
  const { data, error } = await createClient()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("id", id)
    .returns<ProjectRow[]>()
    .maybeSingle();
  if (error) throw error;
  return data ? toRecord(data) : null;
};

export const insertProject = async (project: Project): Promise<void> => {
  const { error } = await createClient()
    .from("projects")
    .insert({ id: project.id, name: project.name });
  if (error) throw error;
};

export const saveProjectName = async (project: Project): Promise<void> => {
  const { error } = await createClient()
    .from("projects")
    .update({ name: project.name })
    .eq("id", project.id);
  if (error) throw error;
};
