/** A copy of a record without one key. */
export const without = <T>(
  record: Record<string, T>,
  key: string,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([id]) => id !== key));
