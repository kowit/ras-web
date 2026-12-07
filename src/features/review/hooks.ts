"use client";

import { useParams, useRouter } from "next/navigation";
import type { KeyboardEvent } from "react";
import { DOCUMENTS } from "@/domain/documents";
import { findProject, type Project } from "@/domain/projects";
import { currentModuleKey, flowInProgress } from "@/domain/review";
import { focusById, useFocusOnChange } from "@/lib/focus";
import { useIsWide } from "@/lib/media";
import { useDocumentsStore } from "@/stores/documents-store";
import { useProjectsStore } from "@/stores/projects-store";
import { useReviewStore } from "@/stores/review-store";
import { useUiStore } from "@/stores/ui-store";
import {
  isSummaryShowing,
  savedMessage,
  toDocumentsView,
  toFailureView,
  toFlowProgressView,
  toHeaderView,
  toModuleListView,
  toQuestionView,
  toResultView,
  toReviewView,
  toStepStrip,
  toSummaryView,
} from "./model";

const PROJECTS_PATH = "/projects";
export const DOCUMENTS_BUTTON_ID = "documents-button";
const CSV_MESSAGE =
  "Export CSV downloads this summary as a CSV file in the app";

const useProjectId = (): string => useParams<{ projectId: string }>().projectId;

const useOptionalProject = (): Project | undefined => {
  const projectId = useProjectId();
  return useProjectsStore((state) => findProject(state.projects, projectId));
};

/** The project under review. Screens that use it only render once it exists. */
const useProject = (): Project => {
  const project = useOptionalProject();
  if (!project) throw new Error("This screen needs a project.");
  return project;
};

/** The current module and the reviewer's place in it. */
const useModuleFlow = () => {
  const project = useProject();
  const unsaved = useReviewStore((state) => state.flows[project.id]);
  return {
    projectId: project.id,
    moduleKey: currentModuleKey(project),
    flow: flowInProgress(project, unsaved),
  };
};

const useGoToProjects = () => {
  const router = useRouter();
  return () => router.push(PROJECTS_PATH);
};

export const useReviewScreen = () => {
  const projectId = useProjectId();
  const project = useOptionalProject();
  const failedModule = useReviewStore((state) => state.failures[projectId]);
  return { view: toReviewView(project, failedModule) };
};

export const useReviewHeader = () => {
  const project = useProject();
  const saveAndExit = useReviewStore((state) => state.saveAndExit);
  const documentsOpen = useDocumentsStore((state) => state.open);
  const toggleDocuments = useDocumentsStore((state) => state.toggle);
  const goToProjects = useGoToProjects();
  return {
    ...toHeaderView(project),
    documentsOpen,
    toggleDocuments,
    saveAndExit: () => {
      saveAndExit(project.id);
      goToProjects();
    },
  };
};

export const useStepStrip = () => toStepStrip(useProject());

export const useReviewLayout = () => ({
  documentsOpen: useDocumentsStore((state) => state.open),
});

export const useModuleList = () => ({
  ...toModuleListView(useProject(), useModuleFlow().flow),
  /** The list starts open on wide screens and folded on phones. */
  startsOpen: useIsWide(),
  documentsOpen: useDocumentsStore((state) => state.open),
});

export const useModulePanel = () => ({
  showSummary: isSummaryShowing(useModuleFlow().flow),
});

export const useFlowProgress = () => {
  const { moduleKey, flow } = useModuleFlow();
  return toFlowProgressView(moduleKey, flow);
};

export const useQuestionCard = () => {
  const { projectId, moduleKey, flow } = useModuleFlow();
  const select = useReviewStore((state) => state.select);
  const next = useReviewStore((state) => state.next);
  const previous = useReviewStore((state) => state.previous);
  const view = toQuestionView(moduleKey, flow);
  return {
    ...view,
    /** Focus moves to the question each time it changes. */
    headingRef: useFocusOnChange<HTMLHeadingElement>(view.key, true),
    select: (value: string) => select(projectId, value),
    next: () => next(projectId),
    previous: () => previous(projectId),
  };
};

export const useModuleSummary = () => {
  const { projectId, moduleKey, flow } = useModuleFlow();
  const restart = useReviewStore((state) => state.restart);
  const previous = useReviewStore((state) => state.previous);
  const askToSubmit = useReviewStore((state) => state.askToSubmit);
  const showToast = useUiStore((state) => state.showToast);
  const view = toSummaryView(moduleKey, flow);
  return {
    ...view,
    headingRef: useFocusOnChange<HTMLHeadingElement>(view.key, true),
    exportCsv: () => showToast(CSV_MESSAGE),
    restart: () => restart(projectId),
    backToQuestions: () => previous(projectId),
    askToSubmit,
  };
};

export const useSubmitDialog = () => {
  const project = useOptionalProject();
  const open = useReviewStore((state) => state.confirmingSubmit);
  const cancel = useReviewStore((state) => state.cancelSubmit);
  const submit = useReviewStore((state) => state.submit);
  const showToast = useUiStore((state) => state.showToast);
  return {
    open,
    cancel,
    confirm: () => {
      if (!project) return;
      const message = savedMessage(
        currentModuleKey(project),
        submit(project.id),
      );
      if (message) showToast(message);
    },
  };
};

export const useReadyToComplete = () => {
  const projectId = useProjectId();
  const complete = useReviewStore((state) => state.complete);
  return {
    complete: () => complete(projectId),
    goToProjects: useGoToProjects(),
  };
};

export const useReviewResult = () => ({
  ...toResultView(useProject()),
  goToProjects: useGoToProjects(),
});

export const useReviewFailure = () => {
  const project = useProject();
  const failedModule = useReviewStore((state) => state.failures[project.id]);
  const dismissFailure = useReviewStore((state) => state.dismissFailure);
  const goToProjects = useGoToProjects();
  return {
    ...toFailureView(project, failedModule),
    returnToProjects: () => {
      dismissFailure(project.id);
      goToProjects();
    },
  };
};

export const useReviewUnavailable = () => ({
  goToProjects: useGoToProjects(),
});

/** PROPOSED feature: the document viewer panel beside the question. */
export const useDocumentsPanel = () => {
  const { moduleKey } = useModuleFlow();
  const chosen = useDocumentsStore((state) => state.chosen);
  const page = useDocumentsStore((state) => state.page);
  const zoom = useDocumentsStore((state) => state.zoom);
  const closePanel = useDocumentsStore((state) => state.close);
  const choose = useDocumentsStore((state) => state.choose);
  const turnPage = useDocumentsStore((state) => state.turnPage);
  const zoomIn = useDocumentsStore((state) => state.zoomIn);
  const zoomOut = useDocumentsStore((state) => state.zoomOut);
  const view = toDocumentsView(moduleKey, chosen, page, zoom);
  const close = () => {
    closePanel();
    focusById(DOCUMENTS_BUTTON_ID);
  };
  return {
    ...view,
    headingRef: useFocusOnChange<HTMLHeadingElement>("documents"),
    close,
    closeOnEscape: (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    },
    choose: (value: string) => choose(Number(value)),
    previousPage: () => turnPage(-1, DOCUMENTS[view.active]),
    nextPage: () => turnPage(1, DOCUMENTS[view.active]),
    zoomIn,
    zoomOut,
  };
};
