import {
  advance,
  findNode,
  startFlow,
  toggleSelection,
} from "@/domain/decision-tree/engine";
import { treeFor } from "@/domain/decision-tree/trees";
import type { Flow } from "@/domain/decision-tree/types";
import type { ModuleKey } from "@/domain/modules";
import {
  completeProject,
  createProject,
  type Project,
  saveDraft,
  saveModuleResult,
  toModuleResult,
} from "@/domain/projects";

/**
 * Sample projects for the clickable shell: the same three projects, with the
 * same answers, as the approved prototype. There is no API yet, so these stand
 * in for the project list and everything created in a session lives in memory.
 */
type SampleAnswers = Partial<Record<ModuleKey, string[]>>;

const HARBOR_POINT: SampleAnswers = {
  permits: ["YES", "YES", "YES", "YES", "YES", "NO"],
  budget: ["YES", "CLASS_5", "YES", "YES", "YES", "YES", "YES", "YES", "LOW"],
  geotech: ["YES", "YES", "YES", "NO", "NO", "NO", "YES"],
  environmental: ["YES", "NO", "NO", "NO", "YES", "YES"],
};

const HARBOR_POINT_DRAFT: string[] = ["YES", "YES", "YES"];

const ELM_STREET: SampleAnswers = {
  permits: ["YES", "YES", "YES", "YES", "YES", "NO"],
  budget: ["YES", "CLASS_2", "YES", "YES", "YES", "YES", "YES", "YES", "LOW"],
  geotech: ["YES", "YES", "NO", "NO", "NO", "NO", "YES"],
  environmental: ["YES", "NO", "NO", "NO", "YES", "YES"],
  construction_docs: [
    "YES",
    "YES",
    "YES",
    "DRAFT",
    "ALL_ADDRESSED",
    "YES",
    "YES",
    "YES",
    "YES",
    "YES",
    "COST_PLUS_GMP",
    "AIA_SERIES",
    "YES",
  ],
  contract: [
    "YES",
    "YES",
    "YES",
    "FINAL",
    "ALL_ADDRESSED",
    "YES",
    "NO",
    "NO",
    "YES",
    "YES",
    "COST_PLUS_GMP",
    "AIA_SERIES",
    "YES",
  ],
  schedule: [
    "COORDINATED",
    "YES",
    "YES",
    "NO",
    "YES",
    "YES",
    "NTP_ISSUED",
    "NO",
  ],
  development_team: ["EXPERIENCED", "YES", "YES", "YES", "YES"],
  project_characteristics: ["NEW_CONSTRUCTION", "NO", "YES"],
};

/** Give the listed answers, in order, from the module's first question. */
const answer = (moduleKey: ModuleKey, values: string[]): Flow => {
  const tree = treeFor(moduleKey);
  return values.reduce(
    (flow, value) =>
      findNode(tree, flow.currentNodeId)
        ? advance(tree, toggleSelection(flow, value))
        : flow,
    startFlow(tree),
  );
};

const withModules = (project: Project, answers: SampleAnswers): Project =>
  (Object.entries(answers) as [ModuleKey, string[]][]).reduce(
    (reviewed, [moduleKey, values]) =>
      saveModuleResult(
        reviewed,
        toModuleResult(moduleKey, answer(moduleKey, values)),
      ),
    project,
  );

export const seedProjects = (): Project[] => [
  saveDraft(
    withModules(createProject("1", "Harbor Point Residences"), HARBOR_POINT),
    {
      moduleKey: "construction_docs",
      flow: answer("construction_docs", HARBOR_POINT_DRAFT),
    },
  ),
  createProject("2", "Route 9 Medical Office"),
  completeProject(
    withModules(createProject("3", "Elm Street Senior Lofts"), ELM_STREET),
  ),
];
