import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seedProjects } from "@/data/seed-projects";
import {
  createProject,
  findProject,
  nextProjectId,
  type Project,
  renameProject,
  replaceProject,
} from "@/domain/projects";
import { savedInBrowser } from "@/lib/persist";

type ProjectsState = {
  projects: Project[];
  /** Adds a project and returns its id. */
  create: (name: string) => string;
  rename: (id: string, name: string) => void;
  /** Stores an updated project produced by a domain function. */
  put: (project: Project) => void;
};

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: seedProjects(),
      create: (name) => {
        const id = nextProjectId(get().projects);
        set(({ projects }) => ({
          projects: [createProject(id, name), ...projects],
        }));
        return id;
      },
      rename: (id, name) => {
        const project = findProject(get().projects, id);
        if (project) get().put(renameProject(project, name));
      },
      put: (project) =>
        set(({ projects }) => ({
          projects: replaceProject(projects, project),
        })),
    }),
    savedInBrowser("projects", ({ projects }) => ({ projects })),
  ),
);
