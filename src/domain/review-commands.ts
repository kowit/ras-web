import { findFinalNode } from "./decision-tree/engine";
import { type AnswerChoice, replay, toChoices } from "./decision-tree/replay";
import { treeFor } from "./decision-tree/trees";
import type { Answer, FinalNode } from "./decision-tree/types";
import type { ModuleKey } from "./modules";
import { completeProject, type Project } from "./projects";
import {
  currentModuleKey,
  reviewStage,
  type SubmitOutcome,
  saveProgress,
  submitModule,
} from "./review";

/**
 * The server's side of the review: each change the browser asks for is
 * checked and recomputed here from the decision trees, with the same engine
 * the screen uses. The browser only says which answers were chosen.
 */
export type ReviewCommand =
  | { kind: "submit"; moduleKey: ModuleKey; answers: AnswerChoice[] }
  | { kind: "save_draft"; moduleKey: ModuleKey; answers: AnswerChoice[] }
  | { kind: "complete" };

/** Which module row the change wrote, and how it now stands. */
export type ModuleChange = {
  moduleKey: ModuleKey;
  status: "in_progress" | "completed" | "failed";
};

export type CommandResult =
  | {
      ok: true;
      project: Project;
      outcome: SubmitOutcome | null;
      changed: ModuleChange | null;
    }
  | { ok: false; error: string };

const rejected = (error: string): CommandResult => ({ ok: false, error });

/** The most answers any path can hold; anything longer is not a real path. */
const MAX_ANSWERS = 200;

/** Reads the answers the browser sent: a list of { nodeId, value } strings. */
export const parseChoices = (input: unknown): AnswerChoice[] | null => {
  if (!Array.isArray(input) || input.length > MAX_ANSWERS) return null;
  const choices = input.map((item) =>
    typeof item?.nodeId === "string" && typeof item?.value === "string"
      ? { nodeId: item.nodeId, value: item.value }
      : null,
  );
  return choices.every((choice) => choice !== null) ? choices : null;
};

const checkModule = (project: Project, moduleKey: ModuleKey): string | null => {
  if (reviewStage(project) !== "running")
    return "The review has no module left to answer";
  if (currentModuleKey(project) !== moduleKey)
    return `${moduleKey} is not the current module`;
  return null;
};

export const runReviewCommand = (
  project: Project,
  command: ReviewCommand,
): CommandResult => {
  if (command.kind === "complete") {
    return reviewStage(project) === "ready_to_complete"
      ? {
          ok: true,
          project: completeProject(project),
          outcome: null,
          changed: null,
        }
      : rejected("The review is not ready to complete");
  }

  const problem = checkModule(project, command.moduleKey);
  if (problem) return rejected(problem);

  const walked = replay(treeFor(command.moduleKey), command.answers);
  if (!walked.ok) return rejected(walked.error);
  const { flow } = walked;

  if (command.kind === "save_draft") {
    const saved = saveProgress(project, command.moduleKey, flow);
    return {
      ok: true,
      project: saved,
      outcome: null,
      changed:
        saved === project
          ? null
          : { moduleKey: command.moduleKey, status: "in_progress" },
    };
  }

  if (flow.finalNodeId === null) {
    return rejected("The answers do not reach a decision");
  }
  const result = submitModule(project, command.moduleKey, flow);
  return {
    ok: true,
    project: result.project,
    outcome: result.outcome,
    changed: {
      moduleKey: command.moduleKey,
      status: result.outcome === "failed" ? "failed" : "completed",
    },
  };
};

/** The decision a module's answers reach, if they reach one. */
export const moduleDecision = (
  moduleKey: ModuleKey,
  answers: Answer[],
): FinalNode | undefined => {
  const tree = treeFor(moduleKey);
  const walked = replay(tree, toChoices(answers));
  return walked.ok ? findFinalNode(tree, walked.flow.finalNodeId) : undefined;
};
