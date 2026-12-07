import type { ModuleKey } from "./modules";

/**
 * PROPOSED feature (not in the current app): project documents a reviewer can
 * read beside a question. Names come from the dissertation's definitions and
 * the module decision-tree PDFs. Pages are sample placeholders.
 */
export type ProjectDocument = {
  name: string;
  kind: string;
  pages: number;
  modules: ModuleKey[];
};

export const DOCUMENTS: ProjectDocument[] = [
  {
    name: "Construction Documents (CDs)",
    kind: "Drawings",
    pages: 42,
    modules: ["construction_docs", "contract"],
  },
  {
    name: "Construction contract (AIA A101)",
    kind: "Contract",
    pages: 18,
    modules: ["contract", "construction_docs"],
  },
  {
    name: "Geotechnical report",
    kind: "Report",
    pages: 36,
    modules: ["geotech"],
  },
  {
    name: "Phase I Environmental Site Assessment (ESA)",
    kind: "Report",
    pages: 64,
    modules: ["environmental"],
  },
  { name: "Hard cost budget", kind: "Budget", pages: 6, modules: ["budget"] },
  { name: "CPM schedule", kind: "Schedule", pages: 12, modules: ["schedule"] },
  {
    name: "Notice to Proceed (NTP) letter",
    kind: "Letter",
    pages: 1,
    modules: ["schedule"],
  },
  { name: "Building permits", kind: "Permit", pages: 4, modules: ["permits"] },
  {
    name: "Will serve letters",
    kind: "Letter",
    pages: 5,
    modules: ["permits", "project_characteristics"],
  },
  {
    name: "Contractor qualification statement (AIA A305)",
    kind: "Form",
    pages: 9,
    modules: ["development_team"],
  },
  {
    name: "ALTA/NSPS survey",
    kind: "Survey",
    pages: 2,
    modules: ["project_characteristics", "construction_docs"],
  },
];

export const ZOOM_MIN = 50;
export const ZOOM_MAX = 200;
export const ZOOM_STEP = 25;

export const isForModule = (
  document: ProjectDocument,
  moduleKey: ModuleKey,
): boolean => document.modules.includes(moduleKey);

/** Document indexes with the current module's documents first, order otherwise kept. */
export const documentOrder = (moduleKey: ModuleKey): number[] => {
  const indexes = DOCUMENTS.map((_, index) => index);
  const forModule = (index: number) => isForModule(DOCUMENTS[index], moduleKey);
  return [
    ...indexes.filter(forModule),
    ...indexes.filter((index) => !forModule(index)),
  ];
};

/** The chosen document, or the first one for the current module. */
export const activeDocumentIndex = (
  chosen: number | null,
  moduleKey: ModuleKey,
): number => chosen ?? documentOrder(moduleKey)[0];

export const clampPage = (page: number, document: ProjectDocument): number =>
  Math.max(1, Math.min(document.pages, page));

export const clampZoom = (zoom: number): number =>
  Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom));

/** Drawings and surveys show a plan; everything else shows lines of text. */
export const isDrawing = (document: ProjectDocument): boolean =>
  document.kind === "Drawings" || document.kind === "Survey";

const SHEET_WIDTH = 560;
const SHEET_RATIO = 0.68;

/** The drawn size of a sample page at a zoom level. */
export const sheetSize = (zoom: number): { width: number; height: number } => {
  const width = Math.round((SHEET_WIDTH * zoom) / 100);
  return { width, height: Math.round(width * SHEET_RATIO) };
};
