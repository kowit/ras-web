import {
  findFinalNode,
  isNegativeOutcome,
  resumeAt,
} from "./decision-tree/engine";
import { treeFor } from "./decision-tree/trees";
import type { Flow } from "./decision-tree/types";
import { MODULE_COUNT, MODULE_ORDER, type ModuleKey } from "./modules";
import {
  completeProject,
  nextModuleKey,
  type Project,
  saveDraft,
  saveModuleResult,
  toModuleResult,
} from "./projects";

/** The screens of the master flow for one project. */
export type ReviewStage = "running" | "ready_to_complete" | "completed";

export type SubmitOutcome = "advanced" | "completed" | "failed";

export const reviewStage = (project: Project): ReviewStage => {
  if (project.status === "completed") return "completed";
  return nextModuleKey(project) === null ? "ready_to_complete" : "running";
};

/** The module the reviewer is on: the first unsaved one, or the last when all are saved. */
export const currentModuleKey = (project: Project): ModuleKey =>
  nextModuleKey(project) ?? MODULE_ORDER[MODULE_COUNT - 1];

/** Header progress, counted from the modules already passed (as in the current app). */
export const progressPercent = (moduleIndex: number): number =>
  Math.round((moduleIndex / MODULE_COUNT) * 100);

/**
 * Resume the saved draft for this module on its last answered question,
 * or start the module from its first question.
 */
export const resumeFlow = (project: Project, moduleKey: ModuleKey): Flow =>
  resumeAt(
    treeFor(moduleKey),
    project.draft?.moduleKey === moduleKey ? project.draft.flow.history : [],
  );

/** Save and exit keeps the answers so far as a draft; with no answers the old draft stays. */
export const saveProgress = (
  project: Project,
  moduleKey: ModuleKey,
  flow: Flow,
): Project =>
  flow.history.length > 0 ? saveDraft(project, { moduleKey, flow }) : project;

/** The flow on screen: unsaved answers first, then the saved draft, then a fresh start. */
export const flowInProgress = (
  project: Project,
  unsaved: Flow | undefined,
): Flow => unsaved ?? resumeFlow(project, currentModuleKey(project));

/**
 * Submit a finished module.
 * A negative decision keeps the answers as a draft and stops the master flow.
 * Otherwise the module is saved; after the last module the project completes.
 */
export const submitModule = (
  project: Project,
  moduleKey: ModuleKey,
  flow: Flow,
): { project: Project; outcome: SubmitOutcome } => {
  const finalNode = findFinalNode(treeFor(moduleKey), flow.finalNodeId);
  if (isNegativeOutcome(finalNode)) {
    return {
      project: saveDraft(project, { moduleKey, flow }),
      outcome: "failed",
    };
  }

  const saved = saveModuleResult(project, toModuleResult(moduleKey, flow));
  return nextModuleKey(saved) === null
    ? { project: completeProject(saved), outcome: "completed" }
    : { project: saved, outcome: "advanced" };
};
