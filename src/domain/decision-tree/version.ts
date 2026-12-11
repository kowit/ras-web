import type { DecisionTree } from "./types";

/**
 * A short fingerprint of a tree's content (FNV-1a over its JSON), saved with
 * each module so its answers can still be read against the tree they were
 * given for after the tree changes.
 */
export const treeVersion = (tree: DecisionTree): string => {
  const hash = [...JSON.stringify(tree)].reduce(
    (value, char) => Math.imul(value ^ char.charCodeAt(0), 0x01000193) >>> 0,
    0x811c9dc5,
  );
  return hash.toString(16).padStart(8, "0");
};
