import type {
  Answer,
  DecisionTree,
  FinalNode,
  Flow,
  ScoreRange,
  TreeNode,
  TreeOption,
} from "./types";

const FINAL_PREFIX = "FINAL";

export const isFinalId = (id: string): boolean => id.startsWith(FINAL_PREFIX);

export const findNode = (
  tree: DecisionTree,
  nodeId: string | null,
): TreeNode | undefined => tree.nodes.find((node) => node.id === nodeId);

export const findFinalNode = (
  tree: DecisionTree,
  nodeId: string | null,
): FinalNode | undefined => tree.final_nodes.find((node) => node.id === nodeId);

export const findOption = (
  node: TreeNode,
  value: string | null,
): TreeOption | undefined =>
  node.options.find((option) => option.value === value);

const toAnswer = (node: TreeNode, option: TreeOption): Answer => ({
  nodeId: node.id,
  value: option.value,
  label: option.label,
  score: option.score,
});

export const startFlow = (tree: DecisionTree): Flow => ({
  history: [],
  currentNodeId: tree.start_node,
  selection: null,
  finalNodeId: null,
});

/** Choosing the selected answer again clears it, as in the current app. */
export const toggleSelection = (flow: Flow, value: string): Flow => ({
  ...flow,
  selection: flow.selection === value ? null : value,
});

export const canAdvance = (flow: Flow): boolean =>
  flow.currentNodeId !== null && flow.selection !== null;

const indexInHistory = (flow: Flow): number =>
  flow.history.findIndex((answer) => answer.nodeId === flow.currentNodeId);

/** The number of the question on screen, counted along the reviewer's path (1 for the first). */
export const questionNumber = (flow: Flow): number => {
  const at = indexInHistory(flow);
  return (at < 0 ? flow.history.length : at) + 1;
};

/** Previous is available once there is an earlier answered question to return to. */
export const canGoBack = (flow: Flow): boolean => {
  const at = indexInHistory(flow);
  return at < 0 ? flow.history.length > 0 : at > 0;
};

export const isAtSummary = (flow: Flow): boolean => flow.finalNodeId !== null;

/**
 * Record the selected answer and move to the next question, or to the summary.
 * Confirming the same answer keeps the answers that came after it, so a reviewer
 * can step back and forward freely. A changed answer drops them, because the
 * path through the tree may differ from that point on.
 */
export const advance = (tree: DecisionTree, flow: Flow): Flow => {
  const node = findNode(tree, flow.currentNodeId);
  const option = node && findOption(node, flow.selection);
  if (!node || !option) return flow;

  const at = indexInHistory(flow);
  const unchanged = at >= 0 && flow.history[at].value === option.value;
  const history = unchanged
    ? flow.history
    : [
        ...(at >= 0 ? flow.history.slice(0, at) : flow.history),
        toAnswer(node, option),
      ];
  const nextAnswer = history.find((answer) => answer.nodeId === option.next);
  return isFinalId(option.next)
    ? {
        history,
        currentNodeId: null,
        selection: null,
        finalNodeId: option.next,
      }
    : {
        history,
        currentNodeId: option.next,
        selection: nextAnswer?.value ?? null,
        finalNodeId: null,
      };
};

/** Show an answered question again, with its answer still selected. */
const showAnswer = (flow: Flow, answer: Answer | undefined): Flow =>
  answer
    ? {
        history: flow.history,
        currentNodeId: answer.nodeId,
        selection: answer.value,
        finalNodeId: null,
      }
    : flow;

/**
 * Return to the question before the current one. Later answers are kept until
 * the reviewer presses Next again, as in the current app.
 */
export const goBack = (flow: Flow): Flow => {
  const at = indexInHistory(flow);
  return showAnswer(
    flow,
    flow.history[at < 0 ? flow.history.length - 1 : at - 1],
  );
};

/** Reopen saved answers on the last answered question, as the current app resumes a draft. */
export const resumeAt = (tree: DecisionTree, history: Answer[]): Flow =>
  history.length === 0
    ? startFlow(tree)
    : showAnswer(
        { history, currentNodeId: null, selection: null, finalNodeId: null },
        history.at(-1),
      );

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

export const totalScore = (history: Answer[]): number =>
  sum(history.map((answer) => answer.score));

/** Lowest and highest totals the tree allows, summed over every question. */
export const scoreRange = (tree: DecisionTree): ScoreRange => {
  const scores = tree.nodes.map((node) =>
    node.options.map((option) => option.score),
  );
  return {
    min: sum(scores.map((options) => Math.min(...options))),
    max: sum(scores.map((options) => Math.max(...options))),
  };
};

/**
 * Progress inside one module: answered questions out of those known to be required
 * so far (the path depends on the answers, so the total grows as the reviewer goes).
 */
export const moduleProgress = (
  tree: DecisionTree,
  flow: Flow,
): { answered: number; required: number; percent: number } => {
  const answered = flow.history.length;
  const last = flow.history.at(-1);
  const lastNode = last && findNode(tree, last.nodeId);
  const lastOption = lastNode && findOption(lastNode, last.value);
  const pathEnds = lastOption !== undefined && isFinalId(lastOption.next);
  const required = Math.max(1, pathEnds ? answered : answered + 1);
  return {
    answered,
    required,
    percent: Math.min(100, Math.round((answered / required) * 100)),
  };
};

/** A negative decision stops the master flow ("Module Not Acceptable"). */
export const isNegativeOutcome = (finalNode: FinalNode | undefined): boolean =>
  finalNode?.sentiment === "negative";

/** Answer questions with `pick` until the tree reaches a final node. */
export const walk = (
  tree: DecisionTree,
  pick: (node: TreeNode) => TreeOption,
): Flow => {
  const step = (flow: Flow): Flow => {
    const node = findNode(tree, flow.currentNodeId);
    if (!node) return flow;
    return step(advance(tree, toggleSelection(flow, pick(node).value)));
  };
  return step(startFlow(tree));
};
