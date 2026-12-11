import { totalScore } from "./decision-tree/engine";
import type { Answer, Flow } from "./decision-tree/types";
import { MODULE_COUNT, MODULE_ORDER, type ModuleKey } from "./modules";

export type ProjectStatus = "in_progress" | "completed";

export type ModuleResult = {
  moduleKey: ModuleKey;
  score: number;
  answers: Answer[];
};

export type Draft = { moduleKey: ModuleKey; flow: Flow };

export type Project = {
  id: string;
  name: string;
  status: ProjectStatus;
  modules: ModuleResult[];
  draft: Draft | null;
  score: number | null;
};

export const PROJECT_NAME_MAX = 200;

export const cleanProjectName = (name: string): string =>
  name.trim().slice(0, PROJECT_NAME_MAX);

export const createProject = (id: string, name: string): Project => ({
  id,
  name: cleanProjectName(name),
  status: "in_progress",
  modules: [],
  draft: null,
  score: null,
});

export const renameProject = (project: Project, name: string): Project => ({
  ...project,
  name: cleanProjectName(name) || project.name,
});

export const findProject = (
  projects: Project[],
  id: string | null,
): Project | undefined => projects.find((project) => project.id === id);

export const replaceProject = (projects: Project[], next: Project): Project[] =>
  projects.map((project) => (project.id === next.id ? next : project));

export const isModuleSaved = (project: Project, key: ModuleKey): boolean =>
  project.modules.some((result) => result.moduleKey === key);

export const savedModuleCount = (project: Project): number =>
  Math.min(project.modules.length, MODULE_COUNT);

/** The first module in the master sequence that is not saved yet. */
export const nextModuleKey = (project: Project): ModuleKey | null =>
  MODULE_ORDER.find((key) => !isModuleSaved(project, key)) ?? null;

export const toModuleResult = (
  moduleKey: ModuleKey,
  flow: Flow,
): ModuleResult => ({
  moduleKey,
  score: totalScore(flow.history),
  answers: flow.history,
});

export const saveModuleResult = (
  project: Project,
  result: ModuleResult,
): Project => ({
  ...project,
  modules: [
    ...project.modules.filter((saved) => saved.moduleKey !== result.moduleKey),
    result,
  ],
  draft: null,
});

export const saveDraft = (project: Project, draft: Draft): Project => ({
  ...project,
  draft,
});

/** Preliminary PCR Score: the plain sum of the saved module scores, as today. */
export const preliminaryScore = (project: Project): number =>
  project.modules.reduce((total, result) => total + result.score, 0);

export const completeProject = (project: Project): Project => ({
  ...project,
  status: "completed",
  score: preliminaryScore(project),
  draft: null,
});

/** Puts a project from the database in the list: in its place, or first when new. */
export const upsertProject = (projects: Project[], next: Project): Project[] =>
  findProject(projects, next.id)
    ? replaceProject(projects, next)
    : [next, ...projects];

export const removeProject = (projects: Project[], id: string): Project[] =>
  projects.filter((project) => project.id !== id);
