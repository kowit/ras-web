import { describe, expect, test } from "bun:test";
import { seedProjects } from "@/data/seed-projects";
import { walk } from "./decision-tree/engine";
import { treeFor } from "./decision-tree/trees";
import { removeProject, upsertProject } from "./projects";
import { submitModule } from "./review";
import { isEcho, isNewer, keepsUnsavedAnswers } from "./sync";

const [harbor, route9, elm] = seedProjects();

describe("live updates", () => {
  test("a newer or unknown copy replaces what is shown; an older one does not", () => {
    expect(isNewer("2026-12-11T08:00:01Z", "2026-12-11T08:00:00Z")).toBe(true);
    expect(isNewer("2026-12-11T08:00:00Z", undefined)).toBe(true);
    expect(isNewer("2026-12-11T07:59:59Z", "2026-12-11T08:00:00Z")).toBe(false);
  });

  test("an event carrying a time already shown is an echo, whatever its format", () => {
    expect(
      isEcho("2026-12-11T08:00:00.123+00:00", "2026-12-11T08:00:00.123Z"),
    ).toBe(true);
    expect(isEcho("2026-12-11T08:00:01Z", "2026-12-11T08:00:00Z")).toBe(false);
    expect(isEcho(null, "2026-12-11T08:00:00Z")).toBe(false);
    expect(isEcho("2026-12-11T08:00:00Z", undefined)).toBe(false);
  });

  test("unsaved answers survive a change elsewhere only on the same module", () => {
    expect(keepsUnsavedAnswers(route9, { ...route9, name: "Renamed" })).toBe(
      true,
    );
    const advanced = submitModule(
      route9,
      "permits",
      walk(treeFor("permits"), (node) => node.options[0]),
    ).project;
    expect(keepsUnsavedAnswers(route9, advanced)).toBe(false);
  });

  test("a project from the database is replaced in place, or added first", () => {
    const list = [harbor, route9];
    expect(
      upsertProject(list, { ...route9, name: "X" }).map((p) => p.name),
    ).toEqual([harbor.name, "X"]);
    expect(upsertProject(list, elm).map((p) => p.id)).toEqual([
      elm.id,
      harbor.id,
      route9.id,
    ]);
    expect(removeProject(list, harbor.id)).toEqual([route9]);
  });
});
