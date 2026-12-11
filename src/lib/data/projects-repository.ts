import type { DataMode } from "@/domain/data-mode";
import type { Project } from "@/domain/projects";
import * as supabaseProjects from "@/lib/supabase/projects";
import { testProjects } from "./test-projects";

/**
 * Where projects come from. The store talks only to this interface and never
 * knows whether it is reading Supabase or the test data in this browser.
 */
export type ProjectsRepository = {
  list: () => Promise<Project[]>;
  insert: (project: Project) => Promise<void>;
  update: (project: Project) => Promise<void>;
};

const liveProjects: ProjectsRepository = {
  list: supabaseProjects.fetchProjects,
  insert: supabaseProjects.insertProject,
  // Live review results are saved by the server actions; only the name is
  // written from the browser.
  update: supabaseProjects.saveProjectName,
};

export const projectsRepository = (mode: DataMode): ProjectsRepository =>
  mode === "test" ? testProjects : liveProjects;
