import {
  advance,
  goBack,
  startFlow,
  toggleSelection,
} from "@/domain/decision-tree/engine";
import { toChoices } from "@/domain/decision-tree/replay";
import { treeFor } from "@/domain/decision-tree/trees";
import type { Flow } from "@/domain/decision-tree/types";
import type { ModuleKey } from "@/domain/modules";
import { completeProject, findProject, type Project } from "@/domain/projects";
import {
  currentModuleKey,
  flowInProgress,
  type SubmitOutcome,
  saveProgress,
  submitModule,
} from "@/domain/review";
import { without } from "@/lib/records";
import {
  type ActionResult,
  completeReviewAction,
  saveDraftAction,
  submitModuleAction,
} from "@/lib/supabase/review-actions";
import { SAVE_FAILED } from "./projects";
import type { Slice } from "./types";

export type ReviewSlice = {
  /** The in-progress answers per project, kept until saved or submitted. */
  flows: Record<string, Flow>;
  /** Projects whose current module returned a decision that is not acceptable. */
  failures: Record<string, ModuleKey>;
  /** Projects with a save on its way to the server. */
  saving: Record<string, boolean>;
  confirmingSubmit: boolean;
  selectAnswer: (projectId: string, value: string) => void;
  nextQuestion: (projectId: string) => void;
  previousQuestion: (projectId: string) => void;
  restartModule: (projectId: string) => void;
  askToSubmit: () => void;
  cancelSubmit: () => void;
  /** Submits the current module and reports what happened. */
  submitCurrentModule: (projectId: string) => SubmitOutcome | null;
  saveAndExit: (projectId: string) => void;
  completeReview: (projectId: string) => void;
  dismissFailure: (projectId: string) => void;
};

export const createReviewSlice: Slice<ReviewSlice> = (set, get) => {
  const projectById = (projectId: string) =>
    findProject(get().projects, projectId);

  /** Apply a pure flow change to one project's flow. */
  const change = (
    projectId: string,
    update: (flow: Flow, key: ModuleKey) => Flow,
  ) => {
    const project = projectById(projectId);
    if (!project) return;
    const flow = flowInProgress(project, get().flows[projectId]);
    set(({ flows }) => ({
      flows: { ...flows, [projectId]: update(flow, currentModuleKey(project)) },
    }));
  };

  /**
   * The screen moves on at once with the same domain rules the server uses.
   * The server then recomputes and saves; what it returns replaces the
   * project. If the save fails, the screen goes back to where it was, the
   * project is read again from the database, and "Save failed" shows.
   */
  const confirm = (
    before: Project,
    unsaved: Flow | undefined,
    save: Promise<ActionResult>,
  ) => {
    const id = before.id;
    set(({ saving }) => ({ saving: { ...saving, [id]: true } }));
    const undo = () => {
      set(({ projects, flows, failures }) => ({
        projects: projects.map((project) =>
          project.id === id ? before : project,
        ),
        flows: unsaved ? { ...flows, [id]: unsaved } : flows,
        failures: without(failures, id),
      }));
      get().showToast(SAVE_FAILED);
      return get().refreshProject(id);
    };
    return save
      .then((result) => {
        if (!result.ok) {
          console.error("Could not save", result.error);
          return undo();
        }
        get().applyRecord(result);
        if (result.outcome !== null) {
          const moduleKey = currentModuleKey(before);
          set(({ failures }) => ({
            failures:
              result.outcome === "failed"
                ? { ...failures, [id]: moduleKey }
                : without(failures, id),
          }));
        }
      })
      .catch((error: unknown) => {
        console.error("Could not save", error);
        return undo();
      })
      .finally(() => set(({ saving }) => ({ saving: without(saving, id) })));
  };

  return {
    flows: {},
    failures: {},
    saving: {},
    confirmingSubmit: false,
    selectAnswer: (projectId, value) =>
      change(projectId, (flow) => toggleSelection(flow, value)),
    nextQuestion: (projectId) =>
      change(projectId, (flow, key) => advance(treeFor(key), flow)),
    previousQuestion: (projectId) => change(projectId, goBack),
    restartModule: (projectId) =>
      change(projectId, (_flow, key) => startFlow(treeFor(key))),
    askToSubmit: () => set({ confirmingSubmit: true }),
    cancelSubmit: () => set({ confirmingSubmit: false }),
    submitCurrentModule: (projectId) => {
      const project = projectById(projectId);
      if (!project) return null;
      const unsaved = get().flows[projectId];
      const flow = flowInProgress(project, unsaved);
      const moduleKey = currentModuleKey(project);
      const result = submitModule(project, moduleKey, flow);
      get().putProject(result.project);
      set(({ flows, failures }) => ({
        confirmingSubmit: false,
        flows: without(flows, projectId),
        failures:
          result.outcome === "failed"
            ? { ...failures, [projectId]: moduleKey }
            : failures,
      }));
      confirm(
        project,
        unsaved,
        submitModuleAction(projectId, moduleKey, toChoices(flow.history)),
      );
      return result.outcome;
    },
    saveAndExit: (projectId) => {
      const project = projectById(projectId);
      if (!project) return;
      const unsaved = get().flows[projectId];
      const flow = flowInProgress(project, unsaved);
      const moduleKey = currentModuleKey(project);
      get().putProject(saveProgress(project, moduleKey, flow));
      set(({ flows }) => ({ flows: without(flows, projectId) }));
      if (flow.history.length > 0) {
        confirm(
          project,
          unsaved,
          saveDraftAction(projectId, moduleKey, toChoices(flow.history)),
        );
      }
    },
    completeReview: (projectId) => {
      const project = projectById(projectId);
      if (!project) return;
      get().putProject(completeProject(project));
      confirm(project, undefined, completeReviewAction(projectId));
    },
    dismissFailure: (projectId) =>
      set(({ failures }) => ({ failures: without(failures, projectId) })),
  };
};
