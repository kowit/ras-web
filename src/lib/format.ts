const MINUS = "−";

/** Scores use a true minus sign so they read clearly in mono type. */
export const formatScore = (score: number): string =>
  score < 0 ? `${MINUS}${Math.abs(score)}` : String(score);

/** A score change in a breakdown: "+0", "−10". */
export const formatScoreDelta = (score: number): string =>
  score < 0 ? formatScore(score) : `+${score}`;

const DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** A calendar date such as "Dec 11, 2026", the same on every device's language. */
export const formatDate = (iso: string): string => DATE.format(new Date(iso));
