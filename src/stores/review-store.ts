import { create } from "zustand";
import { persist } from "zustand/middleware";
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
import { savedInBrowser } from "@/lib/persist";
import { useProjectsStore } from "./projects-store";

type ReviewState = {
  /** The in-progress answers per project, kept until saved or submitted. */
  flows: Record<string, Flow>;
  /** Projects whose current module returned a decision that is not acceptable. */
  failures: Record<string, ModuleKey>;
  confirmingSubmit: boolean;
  select: (projectId: string, value: string) => void;
  next: (projectId: string) => void;
  previous: (projectId: string) => void;
  restart: (projectId: string) => void;
  askToSubmit: () => void;
  cancelSubmit: () => void;
  /** Submits the current module and reports what happened. */
  submit: (projectId: string) => SubmitOutcome | null;
  saveAndExit: (projectId: string) => void;
  complete: (projectId: string) => void;
  dismissFailure: (projectId: string) => void;
};

const without = <T>(
  record: Record<string, T>,
  key: string,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([id]) => id !== key));

const projectById = (projectId: string) =>
  findProject(useProjectsStore.getState().projects, projectId);

export const useReviewStore = create<ReviewState>()(
  persist(
    (set, get) => {
      /** Apply a pure flow change to one project's flow. */
      const change = (
        projectId: string,
        update: (flow: Flow, key: ModuleKey) => Flow,
      ) => {
        const project = projectById(projectId);
        if (!project) return;
        const flow = flowInProgress(project, get().flows[projectId]);
        set(({ flows }) => ({
          flows: {
            ...flows,
            [projectId]: update(flow, currentModuleKey(project)),
          },
        }));
      };

      return {
        flows: {},
        failures: {},
        confirmingSubmit: false,
        select: (projectId, value) =>
          change(projectId, (flow) => toggleSelection(flow, value)),
        next: (projectId) =>
          change(projectId, (flow, key) => advance(treeFor(key), flow)),
        previous: (projectId) => change(projectId, goBack),
        restart: (projectId) =>
          change(projectId, (_flow, key) => startFlow(treeFor(key))),
        askToSubmit: () => set({ confirmingSubmit: true }),
        cancelSubmit: () => set({ confirmingSubmit: false }),
        submit: (projectId) => {
          const project = projectById(projectId);
          if (!project) return null;
          const flow = flowInProgress(project, get().flows[projectId]);
          const moduleKey = currentModuleKey(project);
          const result = submitModule(project, moduleKey, flow);
          useProjectsStore.getState().put(result.project);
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
          useProjectsStore
            .getState()
            .put(saveProgress(project, currentModuleKey(project), flow));
          set(({ flows }) => ({ flows: without(flows, projectId) }));
        },
        complete: (projectId) => {
          const project = projectById(projectId);
          if (project)
            useProjectsStore.getState().put(completeProject(project));
        },
        dismissFailure: (projectId) =>
          set(({ failures }) => ({ failures: without(failures, projectId) })),
      };
    },
    savedInBrowser("review", ({ flows, failures }) => ({ flows, failures })),
  ),
);
