import { describe, expect, test } from "bun:test";
import {
  advance,
  canAdvance,
  canGoBack,
  findFinalNode,
  goBack,
  isAtSummary,
  isNegativeOutcome,
  moduleProgress,
  resumeAt,
  scoreRange,
  startFlow,
  toggleSelection,
  totalScore,
  walk,
} from "./engine";
import type { DecisionTree } from "./types";

const tree: DecisionTree = {
  flow_id: "sample_v1",
  title: "Sample",
  start_node: "first",
  nodes: [
    {
      id: "first",
      prompt: "First question",
      input_type: "choice",
      options: [
        { value: "YES", label: "Yes", score: 0, next: "second" },
        { value: "NO", label: "No", score: -20, next: "FINAL_STOP" },
      ],
    },
    {
      id: "second",
      prompt: "Second question",
      input_type: "choice",
      options: [
        { value: "YES", label: "Yes", score: 0, next: "FINAL_OK" },
        { value: "NO", label: "No", score: -10, next: "FINAL_OK" },
      ],
    },
  ],
  final_nodes: [
    { id: "FINAL_OK", label: "Proceed", sentiment: "positive" },
    { id: "FINAL_STOP", label: "Stop Review", sentiment: "negative" },
  ],
};

const answer = (flow: ReturnType<typeof startFlow>, value: string) =>
  advance(tree, toggleSelection(flow, value));

describe("selection", () => {
  test("choosing the selected answer again clears it", () => {
    const selected = toggleSelection(startFlow(tree), "YES");
    expect(selected.selection).toBe("YES");
    expect(toggleSelection(selected, "YES").selection).toBeNull();
  });

  test("Next needs a selection and Previous needs history", () => {
    const start = startFlow(tree);
    expect(canAdvance(start)).toBe(false);
    expect(canGoBack(start)).toBe(false);
    expect(advance(tree, start)).toBe(start);
    expect(canAdvance(toggleSelection(start, "YES"))).toBe(true);
  });
});

describe("moving through a tree", () => {
  test("an answer leads to the next question", () => {
    const flow = answer(startFlow(tree), "YES");
    expect(flow.currentNodeId).toBe("second");
    expect(flow.selection).toBeNull();
    expect(canGoBack(flow)).toBe(true);
  });

  test("an answer that points at a final node shows the summary", () => {
    const flow = answer(startFlow(tree), "NO");
    expect(isAtSummary(flow)).toBe(true);
    expect(flow.finalNodeId).toBe("FINAL_STOP");
  });

  test("going back restores the last question and keeps later answers", () => {
    const back = goBack(answer(startFlow(tree), "YES"));
    expect(back.currentNodeId).toBe("first");
    expect(back.selection).toBe("YES");
    expect(back.history).toHaveLength(1);
    expect(goBack(back)).toEqual(back);
  });

  test("stepping back and forward without changes keeps every answer", () => {
    const summary = answer(answer(startFlow(tree), "YES"), "NO");
    const first = goBack(goBack(summary));
    expect(first.currentNodeId).toBe("first");
    expect(canGoBack(first)).toBe(false);
    const second = advance(tree, first);
    expect(second.history).toHaveLength(2);
    expect(second.currentNodeId).toBe("second");
    expect(second.selection).toBe("NO");
    expect(advance(tree, second)).toEqual(summary);
  });

  test("changing an earlier answer drops the answers after it", () => {
    const summary = answer(answer(startFlow(tree), "YES"), "NO");
    const first = goBack(goBack(summary));
    const changed = advance(
      tree,
      toggleSelection(toggleSelection(first, "YES"), "NO"),
    );
    expect(changed.history).toHaveLength(1);
    expect(changed.finalNodeId).toBe("FINAL_STOP");
  });

  test("saved answers reopen on the last answered question", () => {
    const flow = answer(startFlow(tree), "YES");
    const resumed = resumeAt(tree, flow.history);
    expect(resumed.currentNodeId).toBe("first");
    expect(resumed.selection).toBe("YES");
    expect(resumeAt(tree, [])).toEqual(startFlow(tree));
  });

  test("progress counts answered questions out of those required so far", () => {
    expect(moduleProgress(tree, startFlow(tree))).toEqual({
      answered: 0,
      required: 1,
      percent: 0,
    });
    const one = answer(startFlow(tree), "YES");
    expect(moduleProgress(tree, one).percent).toBe(50);
    expect(moduleProgress(tree, answer(one, "YES")).percent).toBe(100);
  });

  test("walk answers until a final node", () => {
    const flow = walk(tree, (node) => node.options[0]);
    expect(flow.finalNodeId).toBe("FINAL_OK");
    expect(flow.history).toHaveLength(2);
  });
});

describe("scoring", () => {
  test("the total is the sum of the chosen answers", () => {
    const flow = answer(answer(startFlow(tree), "YES"), "NO");
    expect(totalScore(flow.history)).toBe(-10);
  });

  test("the range sums the lowest and highest answer of every question", () => {
    expect(scoreRange(tree)).toEqual({ min: -30, max: 0 });
  });

  test("only a negative decision is not acceptable", () => {
    expect(isNegativeOutcome(findFinalNode(tree, "FINAL_STOP"))).toBe(true);
    expect(isNegativeOutcome(findFinalNode(tree, "FINAL_OK"))).toBe(false);
  });
});
