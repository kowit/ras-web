import { seedProjects } from "@/data/seed-projects";
import { findProject, type Project, replaceProject } from "@/domain/projects";

/**
 * Test mode's projects: the samples, plus any changes made while testing,
 * kept in this browser only. Nothing here ever reaches Supabase.
 */
const STORAGE_KEY = "ras-web:test-projects:v1";

const read = (): Project[] => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? (JSON.parse(saved) as Project[]) : seedProjects();
};

const write = (projects: Project[]) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

export const testProjects = {
  list: async (): Promise<Project[]> => read(),
  insert: async (project: Project): Promise<void> =>
    write([project, ...read()]),
  update: async (project: Project): Promise<void> => {
    const projects = read();
    if (findProject(projects, project.id))
      write(replaceProject(projects, project));
  },
  /** Back to the samples. */
  reset: async (): Promise<void> => localStorage.removeItem(STORAGE_KEY),
};
