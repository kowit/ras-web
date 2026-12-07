import {
  canAdvance,
  canGoBack,
  findFinalNode,
  findNode,
  isAtSummary,
  moduleProgress,
  questionNumber,
  scoreRange,
  totalScore,
} from "@/domain/decision-tree/engine";
import { treeFor } from "@/domain/decision-tree/trees";
import type { Flow } from "@/domain/decision-tree/types";
import {
  activeDocumentIndex,
  DOCUMENTS,
  documentOrder,
  isDrawing,
  isForModule,
  sheetSize,
  ZOOM_MAX,
  ZOOM_MIN,
} from "@/domain/documents";
import {
  MODULE_COUNT,
  MODULE_ORDER,
  type ModuleKey,
  moduleIndex,
  moduleLabel,
  WORST_TOTAL_SCORE,
} from "@/domain/modules";
import { isModuleSaved, type Project } from "@/domain/projects";
import {
  currentModuleKey,
  progressPercent,
  type ReviewStage,
  reviewStage,
  type SubmitOutcome,
} from "@/domain/review";
import { questionName } from "@/domain/terminology";
import { formatScore } from "@/lib/format";

export type ReviewView = ReviewStage | "failed" | "unavailable";

/** Which master-flow screen to show for a project. */
export const toReviewView = (
  project: Project | undefined,
  failedModule: ModuleKey | undefined,
): ReviewView => {
  if (!project) return "unavailable";
  return failedModule ? "failed" : reviewStage(project);
};

export const toHeaderView = (project: Project) => {
  const moduleKey = currentModuleKey(project);
  const index = moduleIndex(moduleKey);
  return {
    projectName: project.name,
    title: `Module ${index + 1} of ${MODULE_COUNT}: ${moduleLabel(moduleKey)}`,
    progress: `Progress: ${progressPercent(index)}%`,
  };
};

export type StepState = "done" | "live" | "todo";

/** The nine-segment strip under the header: passed, current, still to come. */
export const toStepStrip = (
  project: Project,
): { key: string; state: StepState }[] => {
  const current = moduleIndex(currentModuleKey(project));
  return MODULE_ORDER.map((key, index) => ({
    key,
    state: index < current ? "done" : index === current ? "live" : "todo",
  }));
};

/** What the current module's row says while the reviewer works through it. */
const currentStatus = (flow: Flow): string => {
  if (isAtSummary(flow)) return "Ready to submit";
  return `Question ${questionNumber(flow)}`;
};

/**
 * The side list. Saved modules say Saved, later ones PENDING, and the current
 * one follows the reviewer's answers live.
 */
export const toModuleListView = (project: Project, flow: Flow) => {
  const current = currentModuleKey(project);
  const savedCount = MODULE_ORDER.filter((key) =>
    isModuleSaved(project, key),
  ).length;
  return {
    saved: `${savedCount} of ${MODULE_COUNT} saved`,
    modules: MODULE_ORDER.map((key, index) => {
      const saved = isModuleSaved(project, key);
      const isCurrent = key === current && !saved;
      return {
        key,
        label: moduleLabel(key),
        position: index + 1,
        status: saved ? "Saved" : isCurrent ? currentStatus(flow) : "PENDING",
        statusTone: saved
          ? ("saved" as const)
          : isCurrent
            ? ("live" as const)
            : ("pending" as const),
        isCurrent,
      };
    }),
  };
};

export const toFlowProgressView = (moduleKey: ModuleKey, flow: Flow) => {
  const { answered, required, percent } = moduleProgress(
    treeFor(moduleKey),
    flow,
  );
  return {
    percent,
    text: `Progress: ${percent}% (${answered}/${required})`,
  };
};

export const toQuestionView = (moduleKey: ModuleKey, flow: Flow) => {
  const node = findNode(treeFor(moduleKey), flow.currentNodeId);
  return {
    key: `${moduleKey}:${flow.currentNodeId}`,
    prompt: node?.prompt ?? "",
    options: (node?.options ?? []).map((option) => ({
      value: option.value,
      label: option.label,
      isSelected: option.value === flow.selection,
    })),
    canGoBack: canGoBack(flow),
    canAdvance: canAdvance(flow),
  };
};

const toDecisionView = (moduleKey: ModuleKey, finalNodeId: string | null) => {
  const finalNode = findFinalNode(treeFor(moduleKey), finalNodeId);
  return {
    hasDecision: finalNode !== undefined,
    decision: finalNode?.label ?? "",
    recommendedAction: finalNode?.recommended_action ?? "",
  };
};

export const toSummaryView = (moduleKey: ModuleKey, flow: Flow) => {
  const tree = treeFor(moduleKey);
  const range = scoreRange(tree);
  return {
    ...toDecisionView(moduleKey, flow.finalNodeId),
    key: `${moduleKey}:summary`,
    totalScore: formatScore(totalScore(flow.history)),
    range: `Range: ${formatScore(range.min)} to ${formatScore(range.max)}`,
    answers: flow.history.map((answer, index) => {
      const prompt = findNode(tree, answer.nodeId)?.prompt ?? "";
      return {
        key: answer.nodeId,
        number: index + 1,
        name: questionName(moduleKey, answer.nodeId, prompt),
        prompt,
        answer: answer.label,
        score: formatScore(answer.score),
      };
    }),
  };
};

export const isSummaryShowing = (flow: Flow): boolean => isAtSummary(flow);

/** The message shown after a module is saved; a failed module shows its own screen. */
export const savedMessage = (
  moduleKey: ModuleKey,
  outcome: SubmitOutcome | null,
): string | null =>
  outcome === "advanced" || outcome === "completed"
    ? `${moduleLabel(moduleKey)} saved`
    : null;

/** The failed module's name and decision. Its answers were kept as the project's draft. */
export const toFailureView = (project: Project, moduleKey: ModuleKey) => {
  const flow =
    project.draft?.moduleKey === moduleKey ? project.draft.flow : null;
  return {
    module: moduleLabel(moduleKey),
    decision: toDecisionView(moduleKey, flow?.finalNodeId ?? null).decision,
    totalScore: formatScore(totalScore(flow?.history ?? [])),
  };
};

const TICK_COUNT = 19;

/** The ruler under the final score: 19 ticks, every other one long. */
const TICKS = Array.from({ length: TICK_COUNT }, (_, index) => ({
  key: index,
  isLong: index % 2 === 0,
  left: `${(index / (TICK_COUNT - 1)) * 100}%`,
}));

export const toResultView = (project: Project) => {
  const score = project.score ?? 0;
  return {
    projectName: project.name,
    score: formatScore(score),
    ticks: TICKS,
    barWidth: `${Math.min(100, (score / WORST_TOTAL_SCORE) * 100)}%`,
    worst: formatScore(WORST_TOTAL_SCORE),
    scale: `(0 = best, ${WORST_TOTAL_SCORE} = worst)`,
  };
};

const TEXT_LINE_COUNT = 12;

/** Placeholder lines of text on a sample page; every fourth line is short. */
const TEXT_LINES = Array.from({ length: TEXT_LINE_COUNT }, (_, index) => ({
  key: index,
  y: 50 + index * 22,
  width: index % 4 === 3 ? 240 : 380,
}));

/** PROPOSED feature: what the document viewer panel shows. */
export const toDocumentsView = (
  moduleKey: ModuleKey,
  chosen: number | null,
  page: number,
  zoom: number,
) => {
  const active = activeDocumentIndex(chosen, moduleKey);
  const document = DOCUMENTS[active];
  return {
    active,
    document,
    options: documentOrder(moduleKey).map((index) => ({
      value: index,
      label: `${isForModule(DOCUMENTS[index], moduleKey) ? "For this module · " : ""}${DOCUMENTS[index].name}`,
    })),
    pageLabel: `${page} / ${document.pages}`,
    canPageBack: page > 1,
    canPageForward: page < document.pages,
    zoomLabel: `${zoom}%`,
    canZoomOut: zoom > ZOOM_MIN,
    canZoomIn: zoom < ZOOM_MAX,
    sheet: {
      ...sheetSize(zoom),
      label: `Sample page ${page} of ${document.pages}: ${document.name} (placeholder)`,
      stamp: `PAGE ${page}/${document.pages}`,
      isDrawing: isDrawing(document),
      lines: TEXT_LINES,
    },
    note: `${document.kind} · sample placeholder. Arrow keys scroll the page view; buttons zoom, so no drag or pinch is required.`,
  };
};
