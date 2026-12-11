import { advance, findNode, findOption, startFlow } from "./engine";
import type { Answer, DecisionTree, Flow } from "./types";

/** What the browser sends for one answered question: the question and the chosen value. */
export type AnswerChoice = { nodeId: string; value: string };

export type Replay = { ok: true; flow: Flow } | { ok: false; error: string };

const rejected = (error: string): Replay => ({ ok: false, error });

export const toChoices = (history: Answer[]): AnswerChoice[] =>
  history.map(({ nodeId, value }) => ({ nodeId, value }));

/**
 * Walk the tree again from its first question with the given answers, using
 * the same engine as the screen. Rejects a path exactly where the current
 * app's backend does: an answer for a question other than the expected one,
 * a value that is not one of that question's options, or any answer after
 * the decision is reached.
 */
export const replay = (tree: DecisionTree, choices: AnswerChoice[]): Replay =>
  choices.reduce<Replay>(
    (result, choice) => {
      if (!result.ok) return result;
      const { flow } = result;
      if (flow.finalNodeId !== null) {
        return rejected("Answers contain nodes after a terminal decision");
      }
      const node = findNode(tree, flow.currentNodeId);
      if (!node || choice.nodeId !== node.id) {
        return rejected(
          `Answer node ${choice.nodeId} does not match expected node ${flow.currentNodeId}`,
        );
      }
      if (!findOption(node, choice.value)) {
        return rejected(`Invalid option for node ${node.id}: ${choice.value}`);
      }
      const next = advance(tree, { ...flow, selection: choice.value });
      const revisits =
        next.currentNodeId !== null &&
        next.history.some((answer) => answer.nodeId === next.currentNodeId);
      return revisits
        ? rejected("Cycle detected in traversal")
        : { ok: true, flow: next };
    },
    { ok: true, flow: startFlow(tree) },
  );
