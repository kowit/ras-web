import { findNode } from "@/domain/decision-tree/engine";
import { treeFor } from "@/domain/decision-tree/trees";
import type { Answer } from "@/domain/decision-tree/types";
import { MODULE_COUNT, type ModuleKey, moduleLabel } from "@/domain/modules";
import {
  type Project,
  type ProjectStatus,
  savedModuleCount,
} from "@/domain/projects";
import { questionName } from "@/domain/terminology";
import { formatDate, formatScore } from "@/lib/format";

const STATUS: Record<
  ProjectStatus,
  {
    label: string;
    tone: "live" | "done";
    open: string;
    openVariant: "primary" | "secondary";
  }
> = {
  in_progress: {
    label: "in progress",
    tone: "live",
    open: "Resume project",
    openVariant: "primary",
  },
  completed: {
    label: "completed",
    tone: "done",
    open: "View result",
    openVariant: "secondary",
  },
};

const metaLine = (project: Project): string => {
  if (project.status === "completed" && project.score !== null)
    return `Preliminary score: ${formatScore(project.score)}`;
  return project.draft ? "Draft saved" : "Preliminary PCR review";
};

export const projectHref = (projectId: string): string =>
  `/projects/${projectId}`;

export const toProjectCardView = (project: Project) => {
  const saved = savedModuleCount(project);
  return {
    name: project.name,
    status: STATUS[project.status],
    meta: metaLine(project),
    progressText: `${saved} / ${MODULE_COUNT} modules`,
    progressPercent: (saved / MODULE_COUNT) * 100,
    progress: {
      label: `${project.name} review progress`,
      value: saved,
      max: MODULE_COUNT,
      text: `${saved} of ${MODULE_COUNT} modules`,
    },
  };
};

/** A row of the List layout: the card's facts, one column each. */
export const toProjectRowView = (project: Project, updatedAt?: string) => ({
  ...toProjectCardView(project),
  score:
    project.status === "completed" && project.score !== null
      ? formatScore(project.score)
      : null,
  updated: updatedAt ? formatDate(updatedAt) : null,
});

export const LAYOUTS = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
] as const;

export type SavedResponseView = {
  key: string;
  module: string;
  /** The module score, or null for the draft in progress. */
  score: string | null;
  answers: { key: string; question: string; answer: string }[];
};

const toAnswerViews = (moduleKey: ModuleKey, answers: Answer[]) =>
  answers.map((answer) => ({
    key: answer.nodeId,
    question: questionName(
      moduleKey,
      answer.nodeId,
      findNode(treeFor(moduleKey), answer.nodeId)?.prompt ?? "",
    ),
    answer: answer.label,
  }));

/** Saved modules first, then the draft in progress, as the current app lists them. */
export const toSavedResponseViews = (project: Project): SavedResponseView[] => [
  ...project.modules.map((result) => ({
    key: result.moduleKey,
    module: moduleLabel(result.moduleKey),
    score: `Score ${formatScore(result.score)}`,
    answers: toAnswerViews(result.moduleKey, result.answers),
  })),
  ...(project.draft
    ? [
        {
          key: `${project.draft.moduleKey}-draft`,
          module: moduleLabel(project.draft.moduleKey),
          score: null,
          answers: toAnswerViews(
            project.draft.moduleKey,
            project.draft.flow.history,
          ),
        },
      ]
    : []),
];

export const projectCountLabel = (count: number): string => `${count} projects`;

export const NAME_REQUIRED = "Please fill out this field.";
