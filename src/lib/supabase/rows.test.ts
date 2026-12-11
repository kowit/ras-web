import { describe, expect, test } from "bun:test";
import { seedProjects } from "@/data/seed-projects";
import { toProject, toProjectRow, toSampleRows } from "./rows";

describe("project rows", () => {
  test("a project survives the trip to a row and back", () => {
    for (const project of seedProjects()) {
      expect(toProject(toProjectRow(project))).toEqual(project);
    }
  });

  test("sample rows are stamped newest first, in the samples' order", () => {
    const rows = toSampleRows(seedProjects(), Date.UTC(2026, 0, 1));
    const stamps = rows.map((row) => row.created_at ?? "");
    expect(stamps).toEqual([...stamps].sort().reverse());
    expect(rows.every((row) => !("id" in row))).toBe(true);
  });
});
