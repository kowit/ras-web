/** The nine review modules, in the locked master sequence. Labels are the app's vetted names. */
export const MODULE_ORDER = [
  "permits",
  "budget",
  "geotech",
  "environmental",
  "construction_docs",
  "contract",
  "schedule",
  "development_team",
  "project_characteristics",
] as const;

export type ModuleKey = (typeof MODULE_ORDER)[number];

export const MODULE_COUNT = MODULE_ORDER.length;

/** Worst possible Preliminary PCR Score: nine modules at -100 each. */
export const WORST_TOTAL_SCORE = -100 * MODULE_COUNT;

const MODULE_LABELS: Record<ModuleKey, string> = {
  permits: "Permits Review",
  budget: "Budget Review",
  geotech: "Geotechnical Review",
  environmental: "Environmental Review",
  construction_docs: "Construction Documents Review",
  contract: "Contract Review",
  schedule: "Schedule Review",
  development_team: "Development Team Review",
  project_characteristics: "Project Characteristics",
};

export const moduleLabel = (key: ModuleKey): string => MODULE_LABELS[key];

export const moduleIndex = (key: ModuleKey): number =>
  MODULE_ORDER.indexOf(key);

export const isModuleKey = (value: unknown): value is ModuleKey =>
  MODULE_ORDER.some((key) => key === value);
