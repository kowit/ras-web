import { describe, expect, test } from "bun:test";
import { seedProjects } from "@/data/seed-projects";
import { walk } from "./decision-tree/engine";
import { treeFor } from "./decision-tree/trees";
import { MODULE_COUNT, MODULE_ORDER } from "./modules";
import {
  createProject,
  nextModuleKey,
  preliminaryScore,
  savedModuleCount,
} from "./projects";
import {
  currentModuleKey,
  flowInProgress,
  progressPercent,
  reviewStage,
  submitModule,
} from "./review";

const [inProgress, fresh, completed] = seedProjects();

const readyToComplete = {
  ...completed,
  status: "in_progress" as const,
  score: null,
};

const firstAnswers = (moduleKey: (typeof MODULE_ORDER)[number]) =>
  walk(treeFor(moduleKey), (node) => node.options[0]);

const worstAnswers = (moduleKey: (typeof MODULE_ORDER)[number]) =>
  walk(treeFor(moduleKey), (node) =>
    node.options.reduce((worst, option) =>
      option.score < worst.score ? option : worst,
    ),
  );

describe("review stage", () => {
  test("follows the saved modules and the project status", () => {
    expect(reviewStage(fresh)).toBe("running");
    expect(reviewStage(inProgress)).toBe("running");
    expect(reviewStage(readyToComplete)).toBe("ready_to_complete");
    expect(reviewStage(completed)).toBe("completed");
  });

  test("the current module is the first unsaved one in the master sequence", () => {
    expect(currentModuleKey(fresh)).toBe("permits");
    expect(currentModuleKey(inProgress)).toBe("construction_docs");
    expect(savedModuleCount(inProgress)).toBe(4);
  });

  test("progress counts the modules already passed", () => {
    expect(progressPercent(0)).toBe(0);
    expect(progressPercent(3)).toBe(33);
  });
});

describe("drafts", () => {
  test("a saved draft is resumed for its own module", () => {
    expect(flowInProgress(inProgress, undefined).history).toHaveLength(3);
    expect(flowInProgress(fresh, undefined).history).toHaveLength(0);
  });

  test("unsaved answers win over the draft", () => {
    const unsaved = firstAnswers("construction_docs");
    expect(flowInProgress(inProgress, unsaved)).toBe(unsaved);
  });
});

describe("submitting a module", () => {
  test("an acceptable decision saves the module and advances", () => {
    const { project, outcome } = submitModule(
      fresh,
      "permits",
      firstAnswers("permits"),
    );
    expect(outcome).toBe("advanced");
    expect(nextModuleKey(project)).toBe("budget");
  });

  test("a negative decision stops the flow and keeps the answers as a draft", () => {
    const { project, outcome } = submitModule(
      fresh,
      "permits",
      worstAnswers("permits"),
    );
    expect(outcome).toBe("failed");
    expect(savedModuleCount(project)).toBe(0);
    expect(project.draft?.moduleKey).toBe("permits");
  });

  test("the last module completes the project with the summed score", () => {
    const project = MODULE_ORDER.reduce(
      (reviewed, moduleKey) =>
        submitModule(reviewed, moduleKey, firstAnswers(moduleKey)).project,
      createProject("9", "Sample"),
    );
    expect(project.status).toBe("completed");
    expect(savedModuleCount(project)).toBe(MODULE_COUNT);
    expect(project.score).toBe(preliminaryScore(project));
  });
});

describe("sample projects", () => {
  test("every reviewed module in the samples reached an acceptable decision", () => {
    expect(savedModuleCount(readyToComplete)).toBe(MODULE_COUNT);
    expect(savedModuleCount(completed)).toBe(MODULE_COUNT);
    expect(completed.score).toBe(preliminaryScore(completed));
  });
});
