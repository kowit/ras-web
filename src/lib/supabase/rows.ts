import { resumeAt } from "@/domain/decision-tree/engine";
import { replay, toChoices } from "@/domain/decision-tree/replay";
import { treeFor } from "@/domain/decision-tree/trees";
import type { Answer, Flow } from "@/domain/decision-tree/types";
import { treeVersion } from "@/domain/decision-tree/version";
import { isModuleKey, type ModuleKey, moduleIndex } from "@/domain/modules";
import type { ModuleResult, Project } from "@/domain/projects";
import type { ModuleChange } from "@/domain/review-commands";
import { moduleDecision } from "@/domain/review-commands";

/**
 * The database shape of a project: public.projects, its public.project_modules
 * and their public.module_answers (see supabase/migrations). These functions
 * turn rows into the domain's Project and back, and nothing else.
 */

/** A row of public.module_answers. */
export type AnswerRow = {
  position: number;
  node_id: string;
  value: string;
  label: string;
  score: number;
};

export type ModuleStatus = ModuleChange["status"];

/** A row of public.project_modules, with its answers. */
export type ModuleRow = {
  module_key: string;
  status: ModuleStatus;
  score: number | null;
  module_answers: AnswerRow[];
};

/** A row of public.projects, with its modules, as Supabase returns it. */
export type ProjectRow = {
  id: string;
  name: string;
  status: Project["status"];
  score: number | null;
  updated_at: string;
  project_modules: ModuleRow[];
};

/** A row of public.users: one per auth user. */
/** `username` always equals `email`: people sign in with their email. */
export type UserRow = { username: string; email: string };

export type SignedInUser = { userId: string; email: string };

/** The server's view of the session, handed to the browser store once. */
export type InitialSession = {
  user: SignedInUser | null;
  projects: Project[];
  /** Each project's updated_at, so live updates can skip what is already here. */
  syncedAt: Record<string, string>;
};

/** Everything the app reads about a project, modules and answers included. */
export const PROJECT_COLUMNS =
  "id, name, status, score, updated_at, project_modules(module_key, status, score, module_answers(position, node_id, value, label, score))";

const byPosition = (a: { position: number }, b: { position: number }) =>
  a.position - b.position;

const toAnswer = (row: AnswerRow): Answer => ({
  nodeId: row.node_id,
  value: row.value,
  label: row.label,
  score: row.score,
});

const answersOf = (row: ModuleRow): Answer[] =>
  [...row.module_answers].sort(byPosition).map(toAnswer);

/**
 * A draft reopens where the reviewer left it: the tree is walked again with its
 * answers (so a reached decision shows). If the tree changed since, the saved
 * answers are reopened as they are.
 */
const draftFlow = (moduleKey: ModuleKey, answers: Answer[]): Flow => {
  const tree = treeFor(moduleKey);
  const walked = replay(tree, toChoices(answers));
  return walked.ok
    ? { ...walked.flow, history: answers }
    : resumeAt(tree, answers);
};

type KnownModuleRow = ModuleRow & { module_key: ModuleKey };

const isKnown = (row: ModuleRow): row is KnownModuleRow =>
  isModuleKey(row.module_key);

const inSequence = (a: KnownModuleRow, b: KnownModuleRow) =>
  moduleIndex(a.module_key) - moduleIndex(b.module_key);

export const toProject = (row: ProjectRow): Project => {
  const modules = row.project_modules.filter(isKnown).sort(inSequence);
  const draft = modules.find((module) => module.status !== "completed");
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    score: row.score,
    modules: modules
      .filter((module) => module.status === "completed")
      .map(
        (module): ModuleResult => ({
          moduleKey: module.module_key,
          score: module.score ?? 0,
          answers: answersOf(module),
        }),
      ),
    draft: draft
      ? {
          moduleKey: draft.module_key,
          flow: draftFlow(draft.module_key, answersOf(draft)),
        }
      : null,
  };
};

export const toSyncedAt = (rows: ProjectRow[]): Record<string, string> =>
  Object.fromEntries(rows.map((row) => [row.id, row.updated_at]));

/** The answers a module holds in the project: its saved result, or the draft. */
const moduleAnswers = (project: Project, moduleKey: ModuleKey): Answer[] =>
  project.modules.find((saved) => saved.moduleKey === moduleKey)?.answers ??
  (project.draft?.moduleKey === moduleKey ? project.draft.flow.history : []);

/** One module as public.save_review takes it. */
export type ModulePayload = {
  module_key: ModuleKey;
  position: number;
  status: ModuleStatus;
  score: number | null;
  outcome_id: string | null;
  outcome_sentiment: string | null;
  tree_id: string;
  tree_version: string;
  answers: AnswerRow[];
};

export const toModulePayload = (
  project: Project,
  change: ModuleChange,
): ModulePayload => {
  const { moduleKey, status } = change;
  const answers = moduleAnswers(project, moduleKey);
  const decision = moduleDecision(moduleKey, answers);
  const tree = treeFor(moduleKey);
  return {
    module_key: moduleKey,
    position: moduleIndex(moduleKey) + 1,
    status,
    score:
      status === "in_progress"
        ? null
        : answers.reduce((total, answer) => total + answer.score, 0),
    outcome_id: decision?.id ?? null,
    outcome_sentiment: decision?.sentiment ?? null,
    tree_id: tree.flow_id,
    tree_version: treeVersion(tree),
    answers: answers.map((answer, index) => ({
      position: index + 1,
      node_id: answer.nodeId,
      value: answer.value,
      label: answer.label,
      score: answer.score,
    })),
  };
};

/** The arguments of public.save_review for one change to a project. */
export const toSaveReviewArgs = (
  ownerId: string,
  project: Project,
  change: ModuleChange | null,
) => ({
  p_owner_id: ownerId,
  p_project_id: project.id,
  p_project_status: project.status,
  p_project_score: project.score,
  p_module: change ? toModulePayload(project, change) : null,
});

/**
 * Every module a sample project holds, in the order to save them: the saved
 * modules first, then the draft (saving a module replaces any other draft).
 */
export const sampleModuleChanges = (project: Project): ModuleChange[] => [
  ...project.modules.map(
    (saved): ModuleChange => ({
      moduleKey: saved.moduleKey,
      status: "completed",
    }),
  ),
  ...(project.draft
    ? [{ moduleKey: project.draft.moduleKey, status: "in_progress" as const }]
    : []),
];

/**
 * The new rows for the sample projects a new account starts with. They are
 * stamped a second apart so the newest-first library keeps the samples'
 * order, and Supabase gives them their ids.
 */
export const toSampleRows = (
  projects: Project[],
  now: number,
): { name: string; created_at: string }[] =>
  projects.map((project, index) => ({
    name: project.name,
    created_at: new Date(now - index * 1000).toISOString(),
  }));
