import { describe, expect, test } from "bun:test";
import { seedProjects } from "@/data/seed-projects";
import { walk } from "./decision-tree/engine";
import { toChoices } from "./decision-tree/replay";
import { treeFor } from "./decision-tree/trees";
import type { ModuleKey } from "./modules";
import { savedModuleCount } from "./projects";
import { parseChoices, runReviewCommand } from "./review-commands";

const [inProgress, fresh, completed] = seedProjects();
const readyToComplete = {
  ...completed,
  status: "in_progress" as const,
  score: null,
};

const path = (moduleKey: ModuleKey, pickWorst = false) =>
  toChoices(
    walk(treeFor(moduleKey), (node) =>
      pickWorst
        ? node.options.reduce((low, option) =>
            option.score < low.score ? option : low,
          )
        : node.options[0],
    ).history,
  );

describe("submit", () => {
  test("recomputes the module from the answers alone and advances", () => {
    const result = runReviewCommand(fresh, {
      kind: "submit",
      moduleKey: "permits",
      answers: path("permits"),
    });
    if (!result.ok) throw new Error(result.error);
    expect(result.outcome).toBe("advanced");
    expect(result.changed).toEqual({
      moduleKey: "permits",
      status: "completed",
    });
    expect(savedModuleCount(result.project)).toBe(1);
  });

  test("a negative decision is saved as failed and keeps the answers", () => {
    const result = runReviewCommand(fresh, {
      kind: "submit",
      moduleKey: "permits",
      answers: path("permits", true),
    });
    if (!result.ok) throw new Error(result.error);
    expect(result.outcome).toBe("failed");
    expect(result.changed?.status).toBe("failed");
    expect(result.project.draft?.moduleKey).toBe("permits");
  });

  test("rejects a module that is not the current one", () => {
    const result = runReviewCommand(fresh, {
      kind: "submit",
      moduleKey: "budget",
      answers: path("budget"),
    });
    expect(result.ok).toBe(false);
  });

  test("rejects answers that do not reach a decision", () => {
    const result = runReviewCommand(fresh, {
      kind: "submit",
      moduleKey: "permits",
      answers: path("permits").slice(0, 1),
    });
    expect(result.ok).toBe(false);
  });

  test("rejects a changed value, a wrong question and answers after the decision", () => {
    const answers = path("permits");
    const cases = [
      [{ ...answers[0], value: "MAYBE" }, ...answers.slice(1)],
      [{ ...answers[0], nodeId: "elsewhere" }, ...answers.slice(1)],
      [...answers, answers[0]],
    ];
    for (const bad of cases) {
      expect(
        runReviewCommand(fresh, {
          kind: "submit",
          moduleKey: "permits",
          answers: bad,
        }).ok,
      ).toBe(false);
    }
  });

  test("rejects any module once the review is completed", () => {
    expect(
      runReviewCommand(completed, {
        kind: "submit",
        moduleKey: "permits",
        answers: path("permits"),
      }).ok,
    ).toBe(false);
  });
});

describe("save draft", () => {
  test("keeps partial answers as the draft", () => {
    const result = runReviewCommand(inProgress, {
      kind: "save_draft",
      moduleKey: "construction_docs",
      answers: path("construction_docs").slice(0, 2),
    });
    if (!result.ok) throw new Error(result.error);
    expect(result.project.draft?.flow.history).toHaveLength(2);
    expect(result.changed).toEqual({
      moduleKey: "construction_docs",
      status: "in_progress",
    });
  });

  test("with no answers, nothing changes", () => {
    const result = runReviewCommand(fresh, {
      kind: "save_draft",
      moduleKey: "permits",
      answers: [],
    });
    if (!result.ok) throw new Error(result.error);
    expect(result.changed).toBeNull();
    expect(result.project).toBe(fresh);
  });
});

describe("complete", () => {
  test("completes a review whose modules are all saved", () => {
    const result = runReviewCommand(readyToComplete, { kind: "complete" });
    if (!result.ok) throw new Error(result.error);
    expect(result.project.status).toBe("completed");
    expect(result.project.score).toBe(completed.score);
  });

  test("refuses while modules remain", () => {
    expect(runReviewCommand(inProgress, { kind: "complete" }).ok).toBe(false);
  });
});

describe("reading the browser's answers", () => {
  test("accepts { nodeId, value } strings only", () => {
    expect(parseChoices([{ nodeId: "a", value: "YES", label: "x" }])).toEqual([
      { nodeId: "a", value: "YES" },
    ]);
    expect(parseChoices([{ nodeId: "a", value: 1 }])).toBeNull();
    expect(parseChoices("nope")).toBeNull();
    expect(parseChoices([null])).toBeNull();
  });
});
