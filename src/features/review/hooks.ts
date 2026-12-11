"use client";

import { useParams, useRouter } from "next/navigation";
import type { KeyboardEvent } from "react";
import { csvFileName, summaryCsv } from "@/domain/csv";
import { treeFor } from "@/domain/decision-tree/trees";
import { DOCUMENTS } from "@/domain/documents";
import { findProject, type Project } from "@/domain/projects";
import { currentModuleKey, flowInProgress } from "@/domain/review";
import { downloadText } from "@/lib/download";
import { focusById, useFocusOnChange } from "@/lib/focus";
import { useIsWide } from "@/lib/media";
import { useAppStore } from "@/stores/app-store-provider";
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

const useProjectId = (): string => useParams<{ projectId: string }>().projectId;

const useOptionalProject = (): Project | undefined => {
  const projectId = useProjectId();
  return useAppStore((state) => findProject(state.projects, projectId));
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
  const unsaved = useAppStore((state) => state.flows[project.id]);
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
  const failedModule = useAppStore((state) => state.failures[projectId]);
  return { view: toReviewView(project, failedModule) };
};

export const useReviewHeader = () => {
  const project = useProject();
  const saveAndExit = useAppStore((state) => state.saveAndExit);
  const documentsOpen = useAppStore((state) => state.documentsOpen);
  const toggleDocuments = useAppStore((state) => state.toggleDocuments);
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
  documentsOpen: useAppStore((state) => state.documentsOpen),
});

export const useModuleList = () => ({
  ...toModuleListView(useProject(), useModuleFlow().flow),
  /** The list starts open on wide screens and folded on phones. */
  startsOpen: useIsWide(),
  documentsOpen: useAppStore((state) => state.documentsOpen),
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
  const select = useAppStore((state) => state.selectAnswer);
  const next = useAppStore((state) => state.nextQuestion);
  const previous = useAppStore((state) => state.previousQuestion);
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
  const restart = useAppStore((state) => state.restartModule);
  const previous = useAppStore((state) => state.previousQuestion);
  const askToSubmit = useAppStore((state) => state.askToSubmit);
  const view = toSummaryView(moduleKey, flow);
  return {
    ...view,
    headingRef: useFocusOnChange<HTMLHeadingElement>(view.key, true),
    exportCsv: () => {
      const tree = treeFor(moduleKey);
      downloadText(
        summaryCsv(tree, flow.history),
        csvFileName(tree, Date.now()),
      );
    },
    restart: () => restart(projectId),
    backToQuestions: () => previous(projectId),
    askToSubmit,
  };
};

export const useSubmitDialog = () => {
  const project = useOptionalProject();
  const open = useAppStore((state) => state.confirmingSubmit);
  const cancel = useAppStore((state) => state.cancelSubmit);
  const submit = useAppStore((state) => state.submitCurrentModule);
  const showToast = useAppStore((state) => state.showToast);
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
  const complete = useAppStore((state) => state.completeReview);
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
  const failedModule = useAppStore((state) => state.failures[project.id]);
  const dismissFailure = useAppStore((state) => state.dismissFailure);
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
  const chosen = useAppStore((state) => state.chosenDocument);
  const page = useAppStore((state) => state.documentPage);
  const zoom = useAppStore((state) => state.documentZoom);
  const closePanel = useAppStore((state) => state.closeDocuments);
  const choose = useAppStore((state) => state.chooseDocument);
  const turnPage = useAppStore((state) => state.turnDocumentPage);
  const zoomIn = useAppStore((state) => state.zoomDocumentIn);
  const zoomOut = useAppStore((state) => state.zoomDocumentOut);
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
