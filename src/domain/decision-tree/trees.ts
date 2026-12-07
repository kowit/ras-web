import budget from "@/data/trees/budget.json";
import constructionDocs from "@/data/trees/construction-docs.json";
import developmentTeam from "@/data/trees/development-team.json";
import environmental from "@/data/trees/environmental.json";
import geotech from "@/data/trees/geotech.json";
import permits from "@/data/trees/permits.json";
import projectCharacteristics from "@/data/trees/project-characteristics.json";
import schedule from "@/data/trees/schedule.json";
import type { ModuleKey } from "@/domain/modules";
import type { DecisionTree } from "./types";

/**
 * The decision trees, copied unchanged from the current app's backend.
 * Contract Review uses the Construction Documents tree because the current app
 * serves it from the same endpoint.
 */
const TREES: Record<ModuleKey, DecisionTree> = {
  permits,
  budget,
  geotech,
  environmental,
  construction_docs: constructionDocs,
  contract: constructionDocs,
  schedule,
  development_team: developmentTeam,
  project_characteristics: projectCharacteristics,
};

export const treeFor = (key: ModuleKey): DecisionTree => TREES[key];
