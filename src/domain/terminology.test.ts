import { describe, expect, test } from "bun:test";
import { treeFor } from "./decision-tree/trees";
import { MODULE_ORDER, moduleLabel } from "./modules";
import { questionName } from "./terminology";

describe("terminology", () => {
  test("no question ever shows a raw underscore key", () => {
    const names = MODULE_ORDER.flatMap((moduleKey) =>
      treeFor(moduleKey).nodes.map((node) =>
        questionName(moduleKey, node.id, node.prompt),
      ),
    );
    expect(names.filter((name) => name.includes("_"))).toEqual([]);
    expect(names.filter((name) => name.trim() === "")).toEqual([]);
  });

  test("a question without a confirmed name falls back to its full text", () => {
    expect(questionName("geotech", "seismic", "Seismic concerns?")).toBe(
      "Seismic concerns?",
    );
  });

  test("the same key can carry a different name per module", () => {
    expect(questionName("geotech", "contamination", "")).toBe("Contamination");
    expect(questionName("environmental", "contamination", "")).toBe(
      "Areas of concern (AOCs)",
    );
  });

  test("module labels are the app's vetted names", () => {
    expect(MODULE_ORDER.map(moduleLabel)).not.toContain(undefined);
    expect(moduleLabel("construction_docs")).toBe(
      "Construction Documents Review",
    );
  });
});
