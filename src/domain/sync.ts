import type { Project } from "./projects";
import { currentModuleKey, reviewStage } from "./review";

/**
 * Live updates: the database is the source of truth, and each project carries
 * the time it last changed there (its updated_at).
 */

/** Whether a copy of a project from the database is newer than the one shown. */
export const isNewer = (
  updatedAt: string,
  known: string | undefined,
): boolean => known === undefined || Date.parse(updatedAt) >= Date.parse(known);

/** An event that carries the time already shown is the echo of a save we know about. */
export const isEcho = (
  updatedAt: string | null,
  known: string | undefined,
): boolean =>
  updatedAt !== null &&
  known !== undefined &&
  Date.parse(updatedAt) <= Date.parse(known);

/**
 * Unsaved answers on screen still apply after the project changed elsewhere
 * only while the reviewer is on the same module of the same stage.
 */
export const keepsUnsavedAnswers = (before: Project, after: Project): boolean =>
  reviewStage(before) === reviewStage(after) &&
  currentModuleKey(before) === currentModuleKey(after);
