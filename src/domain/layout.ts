/** How My Projects lays out the library. */
export type ProjectLayout = "grid" | "list";

/** Kept in a cookie so the server draws the chosen layout on the first paint. */
export const PROJECT_LAYOUT_COOKIE = "ras-project-layout";

/** Any value but "list" means grid, so a missing or odd cookie is safe. */
export const parseProjectLayout = (value: string | undefined): ProjectLayout =>
  value === "list" ? "list" : "grid";
