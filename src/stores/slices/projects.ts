import {
  createProject,
  findProject,
  type Project,
  removeProject,
  renameProject,
  replaceProject,
  upsertProject,
} from "@/domain/projects";
import { isEcho, isNewer, keepsUnsavedAnswers } from "@/domain/sync";
import { without } from "@/lib/records";
import {
  fetchProjectRecord,
  fetchProjectRecords,
  insertProject,
  type ProjectRecord,
  saveProjectName,
} from "@/lib/supabase/projects";
import type { Slice } from "./types";

/** The toast when a save does not go through, as in the current app. */
export const SAVE_FAILED = "Save failed";

export type ProjectsSlice = {
  projects: Project[];
  /** Each project's updated_at in the database, as last read. */
  syncedAt: Record<string, string>;
  /** Replaces the list with the signed-in user's projects from Supabase. */
  loadProjects: () => Promise<void>;
  clearProjects: () => void;
  /** Adds a project and returns its id. */
  addProject: (name: string) => string;
  renameProjectById: (id: string, name: string) => void;
  /** Shows a change at once, before the server confirms it. */
  putProject: (project: Project) => void;
  /** Shows a project exactly as the database holds it. */
  applyRecord: (record: ProjectRecord) => void;
  /** Reads one project again from the database (live updates, failed saves). */
  refreshProject: (id: string, updatedAt?: string | null) => Promise<void>;
};

export const createProjectsSlice: Slice<ProjectsSlice> = (set, get) => {
  /** Only the latest load may fill the list, whatever order replies arrive in. */
  let latestLoad = 0;

  /** A direct write from the browser: shown at once, undone if it fails. */
  const writeOrUndo = (write: Promise<void>, undo: () => void) =>
    write.catch((error: unknown) => {
      console.error("Could not save", error);
      undo();
      get().showToast(SAVE_FAILED);
    });

  return {
    projects: [],
    syncedAt: {},
    loadProjects: async () => {
      const thisLoad = ++latestLoad;
      const records = await fetchProjectRecords();
      if (thisLoad === latestLoad)
        set({
          projects: records.map((record) => record.project),
          syncedAt: Object.fromEntries(
            records.map((record) => [record.project.id, record.updatedAt]),
          ),
        });
    },
    clearProjects: () => {
      latestLoad++;
      set({ projects: [], syncedAt: {} });
    },
    addProject: (name) => {
      const project = createProject(crypto.randomUUID(), name);
      set(({ projects }) => ({ projects: [project, ...projects] }));
      writeOrUndo(insertProject(project), () =>
        set(({ projects }) => ({
          projects: removeProject(projects, project.id),
        })),
      );
      return project.id;
    },
    renameProjectById: (id, name) => {
      const before = findProject(get().projects, id);
      if (!before) return;
      const renamed = renameProject(before, name);
      get().putProject(renamed);
      writeOrUndo(saveProjectName(renamed), () => get().refreshProject(id));
    },
    putProject: (project) =>
      set(({ projects }) => ({ projects: replaceProject(projects, project) })),
    applyRecord: ({ project, updatedAt }) => {
      const { projects, syncedAt, flows, failures } = get();
      if (!isNewer(updatedAt, syncedAt[project.id])) return;
      const before = findProject(projects, project.id);
      const keeps = !before || keepsUnsavedAnswers(before, project);
      set({
        projects: upsertProject(projects, project),
        syncedAt: { ...syncedAt, [project.id]: updatedAt },
        flows: keeps ? flows : without(flows, project.id),
        failures: keeps ? failures : without(failures, project.id),
      });
    },
    refreshProject: async (id, updatedAt = null) => {
      if (isEcho(updatedAt, get().syncedAt[id])) return;
      const record = await fetchProjectRecord(id);
      if (record) {
        get().applyRecord(record);
      } else {
        set(({ projects, syncedAt }) => ({
          projects: removeProject(projects, id),
          syncedAt: without(syncedAt, id),
        }));
      }
    },
  };
};
