import { describe, expect, test } from "bun:test";
import { csvFileName, summaryCsv } from "./csv";
import { walk } from "./decision-tree/engine";
import { treeFor } from "./decision-tree/trees";
import type { DecisionTree } from "./decision-tree/types";

const tree: DecisionTree = {
  flow_id: "sample_v1",
  title: "Sample",
  start_node: "first",
  nodes: [
    {
      id: "first",
      prompt: 'Is the "package" complete?',
      input_type: "choice",
      options: [
        { value: "YES", label: "Yes, all", score: 5, next: "FINAL_OK" },
      ],
    },
  ],
  final_nodes: [{ id: "FINAL_OK", label: "Acceptable", sentiment: "positive" }],
};

describe("Export CSV", () => {
  test("matches the current app's rows, quoting and line endings", () => {
    const history = walk(tree, (node) => node.options[0]).history;
    expect(summaryCsv(tree, history)).toBe(
      [
        "index,node_id,prompt,selected_value,selected_label,score",
        '1,first,"Is the ""package"" complete?","YES","Yes, all",5',
        ",,TOTAL,,,5",
      ].join("\r\n"),
    );
  });

  test("adds the sentiment row once a decision is submitted", () => {
    const history = walk(tree, (node) => node.options[0]).history;
    expect(summaryCsv(tree, history, "fail").split("\r\n").at(-1)).toBe(
      ",,SENTIMENT,,NEGATIVE,",
    );
  });

  test("totals a real module and names the file after its tree", () => {
    const permits = treeFor("permits");
    const history = walk(permits, (node) => node.options[0]).history;
    const lines = summaryCsv(permits, history).split("\r\n");
    expect(lines).toHaveLength(history.length + 2);
    expect(csvFileName(permits, 42)).toBe("permits_review_v1_summary_42.csv");
  });
});
