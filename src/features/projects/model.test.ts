import { describe, expect, test } from "bun:test";
import { seedProjects } from "@/data/seed-projects";
import { toProjectCardView, toProjectRowView } from "./model";

describe("toProjectRowView", () => {
  const projects = seedProjects();
  const completed = projects.find((project) => project.status === "completed");
  const draft = projects.find((project) => project.draft !== null);

  test("a row shows the same facts as the card", () => {
    for (const project of projects) {
      expect(toProjectRowView(project)).toMatchObject(
        toProjectCardView(project),
      );
    }
  });

  test("completed projects show their score; others show none", () => {
    if (!completed?.score || !draft) throw new Error("seed changed");
    expect(toProjectRowView(completed).score).toBe(
      toProjectCardView(completed).meta.replace("Preliminary score: ", ""),
    );
    expect(toProjectRowView(draft).score).toBeNull();
  });

  test("the updated date reads the same on every device", () => {
    expect(toProjectRowView(projects[0], "2026-12-11T17:55:58Z").updated).toBe(
      "Dec 11, 2026",
    );
    expect(toProjectRowView(projects[0]).updated).toBeNull();
  });
});
