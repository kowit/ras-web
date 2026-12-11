import { findNode, totalScore } from "./decision-tree/engine";
import type { Answer, DecisionTree } from "./decision-tree/types";

/**
 * Export CSV, exactly as the current app builds it (DecisionFlow.jsx,
 * exportCSV): one row per answered question, a TOTAL row, and a SENTIMENT row
 * only once a submitted decision's sentiment is known.
 */
const HEADERS = [
  "index",
  "node_id",
  "prompt",
  "selected_value",
  "selected_label",
  "score",
];

const quoted = (value: string): string => `"${value.replace(/"/g, '""')}"`;

export type CsvSentiment = "success" | "fail" | null;

const SENTIMENT_LABELS: Record<"success" | "fail", string> = {
  success: "POSITIVE",
  fail: "NEGATIVE",
};

export const summaryCsv = (
  tree: DecisionTree,
  history: Answer[],
  sentiment: CsvSentiment = null,
): string =>
  [
    HEADERS.join(","),
    ...history.map((answer, index) =>
      [
        index + 1,
        answer.nodeId,
        quoted(findNode(tree, answer.nodeId)?.prompt || answer.nodeId),
        quoted(answer.value),
        quoted(answer.label),
        answer.score,
      ].join(","),
    ),
    ["", "", "TOTAL", "", "", totalScore(history)].join(","),
    ...(sentiment
      ? [["", "", "SENTIMENT", "", SENTIMENT_LABELS[sentiment], ""].join(",")]
      : []),
  ].join("\r\n");

export const csvFileName = (tree: DecisionTree, now: number): string =>
  `${tree.flow_id || "decision_flow"}_summary_${now}.csv`;
