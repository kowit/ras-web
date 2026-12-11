import { describe, expect, test } from "bun:test";
import { seedProjects } from "@/data/seed-projects";
import { walk } from "@/domain/decision-tree/engine";
import { treeFor } from "@/domain/decision-tree/trees";
import { createProject, type Project } from "@/domain/projects";
import { submitModule } from "@/domain/review";
import {
  type ModuleRow,
  type ProjectRow,
  sampleModuleChanges,
  toModulePayload,
  toProject,
  toSampleRows,
  toSaveReviewArgs,
  toSyncedAt,
} from "./rows";

/** What the database holds after saving every module of a project through save_review. */
const storedRow = (project: Project): ProjectRow => ({
  id: project.id,
  name: project.name,
  status: project.status,
  score: project.score,
  updated_at: "2026-12-11T00:00:00Z",
  project_modules: sampleModuleChanges(project)
    .map((change) => toModulePayload(project, change))
    .reverse()
    .map(
      (payload): ModuleRow => ({
        module_key: payload.module_key,
        status: payload.status,
        score: payload.score,
        module_answers: [...payload.answers].reverse(),
      }),
    ),
});

const worst = (project: Project) =>
  submitModule(
    project,
    "permits",
    walk(treeFor("permits"), (node) =>
      node.options.reduce((low, option) =>
        option.score < low.score ? option : low,
      ),
    ),
  ).project;

describe("project rows", () => {
  test("every sample project survives the trip to rows and back", () => {
    for (const project of seedProjects()) {
      expect(toProject(storedRow(project))).toEqual(project);
    }
  });

  test("modules and answers come back in order, whatever order the rows arrive in", () => {
    const [harbor] = seedProjects();
    const back = toProject(storedRow(harbor));
    expect(back.modules.map((saved) => saved.moduleKey)).toEqual([
      "permits",
      "budget",
      "geotech",
      "environmental",
    ]);
  });

  test("a failed module comes back as the draft, on its decision", () => {
    const failed = worst(createProject("p", "Failing"));
    const row = {
      ...storedRow(failed),
      project_modules: storedRow(failed).project_modules.map((module) => ({
        ...module,
        status: "failed" as const,
      })),
    };
    const back = toProject(row);
    expect(back.modules).toEqual([]);
    expect(back.draft?.moduleKey).toBe("permits");
    expect(back.draft?.flow.finalNodeId).toBe(
      failed.draft?.flow.finalNodeId ?? "missing",
    );
    expect(back.draft?.flow.history).toEqual(failed.draft?.flow.history ?? []);
  });

  test("rows for unknown modules are ignored", () => {
    const row = storedRow(createProject("p", "Odd"));
    const back = toProject({
      ...row,
      project_modules: [
        {
          module_key: "unknown",
          status: "completed",
          score: 1,
          module_answers: [],
        },
      ],
    });
    expect(back.modules).toEqual([]);
  });

  test("synced times are kept per project", () => {
    const row = storedRow(createProject("p", "Odd"));
    expect(toSyncedAt([row])).toEqual({ p: row.updated_at });
  });
});

describe("save_review arguments", () => {
  test("a saved module carries its score, decision, tree and numbered answers", () => {
    const [harbor] = seedProjects();
    const args = toSaveReviewArgs("owner", harbor, {
      moduleKey: "budget",
      status: "completed",
    });
    const budget = harbor.modules.find((saved) => saved.moduleKey === "budget");
    expect(args.p_owner_id).toBe("owner");
    expect(args.p_project_status).toBe("in_progress");
    expect(args.p_module?.position).toBe(2);
    expect(args.p_module?.score).toBe(budget?.score ?? Number.NaN);
    expect(args.p_module?.tree_id).toBe("budget_review_v1");
    expect(args.p_module?.outcome_id).toMatch(/^FINAL/);
    expect(args.p_module?.answers.map((answer) => answer.position)).toEqual(
      budget?.answers.map((_, index) => index + 1) ?? [],
    );
  });

  test("a draft has no score, and Contract Review names the Construction Documents tree", () => {
    const [harbor] = seedProjects();
    const draft = toModulePayload(harbor, {
      moduleKey: "construction_docs",
      status: "in_progress",
    });
    expect(draft.score).toBeNull();
    expect(draft.outcome_id).toBeNull();
    expect(draft.answers).toHaveLength(3);
    expect(
      toModulePayload(harbor, { moduleKey: "contract", status: "in_progress" })
        .tree_id,
    ).toBe("cd_review_v1");
  });

  test("completing sends no module", () => {
    const [, , completed] = seedProjects();
    const args = toSaveReviewArgs("owner", completed, null);
    expect(args.p_module).toBeNull();
    expect(args.p_project_status).toBe("completed");
    expect(args.p_project_score).toBe(completed.score);
  });
});

describe("sample rows", () => {
  test("are stamped newest first, in the samples' order, without ids", () => {
    const rows = toSampleRows(seedProjects(), Date.UTC(2026, 0, 1));
    const stamps = rows.map((row) => row.created_at);
    expect(stamps).toEqual([...stamps].sort().reverse());
    expect(rows.every((row) => !("id" in row))).toBe(true);
  });
});
