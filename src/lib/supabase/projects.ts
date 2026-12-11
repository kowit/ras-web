import type { Project } from "@/domain/projects";
import { createClient } from "./client";
import {
  PROJECT_COLUMNS,
  type ProjectRow,
  toProject,
  toProjectRow,
  toSampleRows,
} from "./rows";

/** The signed-in user's projects, newest first. RLS limits the rows to theirs. */
export const fetchProjects = async (): Promise<Project[]> => {
  const { data, error } = await createClient()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .order("created_at", { ascending: false })
    .returns<ProjectRow[]>();
  if (error) throw error;
  return data.map(toProject);
};

export const insertProject = async (project: Project): Promise<void> => {
  const { error } = await createClient()
    .from("projects")
    .insert(toProjectRow(project));
  if (error) throw error;
};

/** Gives a new account the sample projects, in the samples' order. */
export const insertSampleProjects = async (
  projects: Project[],
): Promise<void> => {
  const { error } = await createClient()
    .from("projects")
    .insert(toSampleRows(projects, Date.now()));
  if (error) throw error;
};

export const updateProject = async (project: Project): Promise<void> => {
  const { id, ...changes } = toProjectRow(project);
  const { error } = await createClient()
    .from("projects")
    .update(changes)
    .eq("id", id);
  if (error) throw error;
};
