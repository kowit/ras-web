import { describe, expect, test } from "bun:test";
import budget from "@/data/trees/budget.json";
import constructionDocs from "@/data/trees/construction-docs.json";
import developmentTeam from "@/data/trees/development-team.json";
import environmental from "@/data/trees/environmental.json";
import geotech from "@/data/trees/geotech.json";
import permits from "@/data/trees/permits.json";
import projectCharacteristics from "@/data/trees/project-characteristics.json";
import schedule from "@/data/trees/schedule.json";
import {
  advance,
  findFinalNode,
  isNegativeOutcome,
  startFlow,
  totalScore,
} from "./engine";
import { type AnswerChoice, replay } from "./replay";
import type { DecisionTree, Flow } from "./types";

/**
 * Every path through every tree, scored by the current app's Python backend
 * (_compute_total_score_and_final and _map_sentiment_from_tree in
 * ConstructionProject/views.py). Each path is
 * [chosen values, total score, final node, sentiment].
 */
type PythonPath = [string[], number, string, "success" | "fail" | null];
type PythonInvalid = {
  kind: string;
  answers: AnswerChoice[];
  rejected: boolean;
};
type Fixture = {
  paths: Record<string, PythonPath[]>;
  invalid: Record<string, PythonInvalid[]>;
};

const fixture: Fixture = await Bun.file(
  new URL("./fixtures/python-parity.json", import.meta.url),
).json();

const TREES: Record<string, DecisionTree> = {
  budget,
  "construction-docs": constructionDocs,
  "development-team": developmentTeam,
  environmental,
  geotech,
  permits,
  "project-characteristics": projectCharacteristics,
  schedule,
};

/** The answers as the browser sends them: each value with the question it answers. */
const toChoices = (tree: DecisionTree, values: string[]): AnswerChoice[] =>
  values.reduce<{ flow: Flow; choices: AnswerChoice[] }>(
    ({ flow, choices }, value) => ({
      flow: advance(tree, { ...flow, selection: value }),
      choices: [...choices, { nodeId: flow.currentNodeId ?? "", value }],
    }),
    { flow: startFlow(tree), choices: [] },
  ).choices;

describe("parity with the current app's Python backend", () => {
  test("covers all eight trees", () => {
    expect(Object.keys(fixture.paths).sort()).toEqual(
      Object.keys(TREES).sort(),
    );
  });

  for (const [name, tree] of Object.entries(TREES)) {
    test(`${name}: every path scores, ends and stops the same`, () => {
      const paths = fixture.paths[name];
      const mismatches = paths.flatMap<unknown>(
        ([values, total, final, sentiment]) => {
          const result = replay(tree, toChoices(tree, values));
          if (!result.ok) return [{ values, error: result.error }];
          const { flow } = result;
          const stops = isNegativeOutcome(
            findFinalNode(tree, flow.finalNodeId),
          );
          const same =
            totalScore(flow.history) === total &&
            flow.finalNodeId === final &&
            stops === (sentiment === "fail");
          return same
            ? []
            : [
                {
                  values,
                  python: { total, final, sentiment },
                  ts: {
                    total: totalScore(flow.history),
                    final: flow.finalNodeId,
                    stops,
                  },
                },
              ];
        },
      );
      expect(paths.length).toBeGreaterThan(0);
      expect(mismatches).toEqual([]);
    });

    test(`${name}: rejects the same invalid answers`, () => {
      for (const { kind, answers, rejected } of fixture.invalid[name]) {
        expect({ kind, rejected: !replay(tree, answers).ok }).toEqual({
          kind,
          rejected,
        });
      }
    });
  }
});
