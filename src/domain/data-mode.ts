/**
 * Live mode reads and writes the user's real projects. Test mode swaps in
 * sample data kept only in this browser, so nothing real is touched.
 */
export type DataMode = "live" | "test";

export const DATA_MODE_COOKIE = "ras-data-mode";

/** Any value but "test" means live, so a missing or odd cookie is safe. */
export const parseDataMode = (value: string | undefined): DataMode =>
  value === "test" ? "test" : "live";

export const otherMode = (mode: DataMode): DataMode =>
  mode === "test" ? "live" : "test";

export const TEST_DATA_LABEL = "Test data";
export const TEST_DATA_BANNER = "You're viewing test data";
export const RESET_TEST_DATA = "Reset test data";
