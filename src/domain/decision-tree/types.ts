/** Shapes of the decision-tree JSON files, kept exactly as the current app stores them. */
export type TreeOption = {
  value: string;
  label: string;
  score: number;
  next: string;
  help?: string;
};

export type TreeNode = {
  id: string;
  prompt: string;
  input_type: string;
  options: TreeOption[];
};

export type FinalNode = {
  id: string;
  label: string;
  score?: number;
  sentiment?: string;
  recommended_action?: string;
};

export type DecisionTree = {
  flow_id: string;
  title: string;
  start_node: string;
  nodes: TreeNode[];
  final_nodes: FinalNode[];
};

/** One answered question. */
export type Answer = {
  nodeId: string;
  value: string;
  label: string;
  score: number;
};

/**
 * Where a reviewer is inside one module.
 * `currentNodeId` is null once a final node is reached (the summary is showing).
 */
export type Flow = {
  history: Answer[];
  currentNodeId: string | null;
  selection: string | null;
  finalNodeId: string | null;
};

export type ScoreRange = { min: number; max: number };
