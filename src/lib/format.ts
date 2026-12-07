const MINUS = "−";

/** Scores use a true minus sign so they read clearly in mono type. */
export const formatScore = (score: number): string =>
  score < 0 ? `${MINUS}${Math.abs(score)}` : String(score);

/** A score change in a breakdown: "+0", "−10". */
export const formatScoreDelta = (score: number): string =>
  score < 0 ? formatScore(score) : `+${score}`;
