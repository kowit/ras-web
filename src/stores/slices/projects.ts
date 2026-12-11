import {
  createProject,
  findProject,
  type Project,
  renameProject,
  replaceProject,
} from "@/domain/projects";
import {
  fetchProjects,
  insertProject,
  updateProject,
} from "@/lib/supabase/projects";
import type { Slice } from "./types";

export type ProjectsSlice = {
  projects: Project[];
  /** Replaces the list with the signed-in user's projects from Supabase. */
  loadProjects: () => Promise<void>;
  clearProjects: () => void;
  /** Adds a project and returns its id. */
  addProject: (name: string) => string;
  renameProjectById: (id: string, name: string) => void;
  /** Stores an updated project produced by a domain function. */
  putProject: (project: Project) => void;
};

/** Changes show at once and are then saved to Supabase. */
const save = (write: Promise<void>) =>
  write.catch((error: unknown) => console.error("Could not save", error));

export const createProjectsSlice: Slice<ProjectsSlice> = (set, get) => {
  /** Only the latest load may fill the list, whatever order replies arrive in. */
  let latestLoad = 0;
  return {
    projects: [],
    loadProjects: async () => {
      const thisLoad = ++latestLoad;
      const projects = await fetchProjects();
      if (thisLoad === latestLoad) set({ projects });
    },
    clearProjects: () => {
      latestLoad++;
      set({ projects: [] });
    },
    addProject: (name) => {
      const project = createProject(crypto.randomUUID(), name);
      set(({ projects }) => ({ projects: [project, ...projects] }));
      save(insertProject(project));
      return project.id;
    },
    renameProjectById: (id, name) => {
      const project = findProject(get().projects, id);
      if (project) get().putProject(renameProject(project, name));
    },
    putProject: (project) => {
      set(({ projects }) => ({ projects: replaceProject(projects, project) }));
      save(updateProject(project));
    },
  };
};
