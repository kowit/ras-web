"use server";

import { seedProjects } from "@/data/seed-projects";
import { isModuleKey } from "@/domain/modules";
import type { Project } from "@/domain/projects";
import type { SubmitOutcome } from "@/domain/review";
import {
  parseChoices,
  type ReviewCommand,
  runReviewCommand,
} from "@/domain/review-commands";
import { createAdminClient } from "./admin";
import { verifySession } from "./dal";
import {
  PROJECT_COLUMNS,
  type ProjectRow,
  sampleModuleChanges,
  toProject,
  toSampleRows,
  toSaveReviewArgs,
} from "./rows";
import { createClient } from "./server";

/**
 * The review's writes. The browser sends only which answers were chosen; the
 * server checks the session and the project's owner, walks the decision tree
 * again with the same engine as the screen, recomputes every score and
 * decision, saves them in one transaction (public.save_review) and returns the
 * project as the database now holds it.
 */

export type SavedProject = { project: Project; updatedAt: string };

export type ActionResult =
  | ({ ok: true; outcome: SubmitOutcome | null } & SavedProject)
  | { ok: false; error: string };

type Supabase = Awaited<ReturnType<typeof createClient>>;

const failed = (error: string): ActionResult => ({ ok: false, error });

/** Reads through the user's session, so row level security proves ownership. */
const loadProject = async (
  supabase: Supabase,
  projectId: string,
): Promise<ProjectRow | null> => {
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("id", projectId)
    .returns<ProjectRow[]>()
    .maybeSingle();
  if (error) console.error("Could not load project", error);
  return data;
};

const toSaved = (row: ProjectRow): SavedProject => ({
  project: toProject(row),
  updatedAt: row.updated_at,
});

const run = async (
  projectId: unknown,
  command: ReviewCommand,
): Promise<ActionResult> => {
  const userId = await verifySession();
  if (typeof projectId !== "string") return failed("Invalid project");

  const supabase = await createClient();
  const row = await loadProject(supabase, projectId);
  if (!row) return failed("Project not found");

  const result = runReviewCommand(toProject(row), command);
  if (!result.ok) return failed(result.error);

  const writer = createAdminClient() ?? supabase;
  const { error } = await writer.rpc(
    "save_review",
    toSaveReviewArgs(userId, result.project, result.changed),
  );
  if (error) {
    console.error("Could not save review", error);
    return failed("Could not save");
  }

  const saved = await loadProject(supabase, projectId);
  return saved
    ? { ok: true, outcome: result.outcome, ...toSaved(saved) }
    : failed("Project not found");
};

const moduleCommand = (
  kind: "submit" | "save_draft",
  moduleKey: unknown,
  answers: unknown,
): ReviewCommand | null => {
  const choices = parseChoices(answers);
  return isModuleKey(moduleKey) && choices
    ? { kind, moduleKey, answers: choices }
    : null;
};

/** Submit: saves the module, or keeps it as failed after a negative decision. */
export async function submitModuleAction(
  projectId: string,
  moduleKey: string,
  answers: { nodeId: string; value: string }[],
): Promise<ActionResult> {
  const command = moduleCommand("submit", moduleKey, answers);
  return command ? run(projectId, command) : failed("Invalid answers");
}

/** Save and exit: keeps the answers so far as the module's draft. */
export async function saveDraftAction(
  projectId: string,
  moduleKey: string,
  answers: { nodeId: string; value: string }[],
): Promise<ActionResult> {
  const command = moduleCommand("save_draft", moduleKey, answers);
  return command ? run(projectId, command) : failed("Invalid answers");
}

/** Complete Review: sets the Preliminary PCR Score once every module is saved. */
export async function completeReviewAction(
  projectId: string,
): Promise<ActionResult> {
  return run(projectId, { kind: "complete" });
}

type Writer = NonNullable<ReturnType<typeof createAdminClient>> | Supabase;

/** Saves one sample: the project row, each module in turn, then its status. */
const addSample = async (
  writer: Writer,
  userId: string,
  sample: Project,
  row: { name: string; created_at: string },
): Promise<boolean> => {
  const { data, error } = await writer
    .from("projects")
    .insert({ ...row, owner_id: userId })
    .select("id")
    .single();
  if (error) {
    console.error("Could not add a sample project", error);
    return false;
  }
  const project: Project = { ...sample, id: data.id };
  const inProgress: Project = {
    ...project,
    status: "in_progress",
    score: null,
  };
  const saves = [
    ...sampleModuleChanges(project).map((change) =>
      toSaveReviewArgs(userId, inProgress, change),
    ),
    ...(project.status === "completed"
      ? [toSaveReviewArgs(userId, project, null)]
      : []),
  ];
  for (const args of saves) {
    const { error: saveError } = await writer.rpc("save_review", args);
    if (saveError) {
      console.error("Could not save a sample module", saveError);
      return false;
    }
  }
  return true;
};

/** Gives a new account the sample projects, with their modules, in the samples' order. */
export async function addSampleProjectsAction(): Promise<{ ok: boolean }> {
  const userId = await verifySession();
  const writer = createAdminClient() ?? (await createClient());
  const samples = seedProjects();
  const rows = toSampleRows(samples, Date.now());
  for (const [index, sample] of samples.entries()) {
    if (!(await addSample(writer, userId, sample, rows[index]))) {
      return { ok: false };
    }
  }
  return { ok: true };
}
