import {
  advance,
  goBack,
  startFlow,
  toggleSelection,
} from "@/domain/decision-tree/engine";
import { treeFor } from "@/domain/decision-tree/trees";
import type { Flow } from "@/domain/decision-tree/types";
import type { ModuleKey } from "@/domain/modules";
import { completeProject, findProject } from "@/domain/projects";
import {
  currentModuleKey,
  flowInProgress,
  type SubmitOutcome,
  saveProgress,
  submitModule,
} from "@/domain/review";
import type { Slice } from "./types";

export type ReviewSlice = {
  /** The in-progress answers per project, kept until saved or submitted. */
  flows: Record<string, Flow>;
  /** Projects whose current module returned a decision that is not acceptable. */
  failures: Record<string, ModuleKey>;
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

const without = <T>(
  record: Record<string, T>,
  key: string,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([id]) => id !== key));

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

  return {
    flows: {},
    failures: {},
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
      const flow = flowInProgress(project, get().flows[projectId]);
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
      return result.outcome;
    },
    saveAndExit: (projectId) => {
      const project = projectById(projectId);
      if (!project) return;
      const flow = flowInProgress(project, get().flows[projectId]);
      get().putProject(saveProgress(project, currentModuleKey(project), flow));
      set(({ flows }) => ({ flows: without(flows, projectId) }));
    },
    completeReview: (projectId) => {
      const project = projectById(projectId);
      if (project) get().putProject(completeProject(project));
    },
    dismissFailure: (projectId) =>
      set(({ failures }) => ({ failures: without(failures, projectId) })),
  };
};
