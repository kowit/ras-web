"use client";

import clsx from "clsx";
import { useReviewResult } from "../hooks";

/** The dark instrument panel with the Preliminary PCR Score and its 0 to −900 ruler. */
export function ScoreDisplay() {
  const result = useReviewResult();
  return (
    <section
      aria-label="Preliminary PCR Score"
      className="rounded-md border border-display-line bg-display-bg p-[22px] text-left text-display-ink"
    >
      <span className="type-micro text-display-muted">
        Preliminary PCR Score
      </span>
      <div className="type-score mt-3.5 mb-1 md:text-[96px]">
        {result.score}
      </div>
      <div
        aria-hidden="true"
        className="relative mt-4 mb-1 h-7 border-display-line border-b"
      >
        {result.ticks.map((tick) => (
          <i
            key={tick.key}
            style={{ left: tick.left }}
            className={clsx(
              "absolute bottom-0 w-px",
              tick.isLong ? "h-3.5 bg-display-muted" : "h-2 bg-display-line",
            )}
          />
        ))}
        <b
          style={{ width: result.barWidth }}
          className="-bottom-px absolute left-0 h-[3px] bg-display-ink"
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-1.5 flex justify-between font-medium font-mono text-[11px] text-display-muted leading-[normal]"
      >
        <span>0</span>
        <span>{result.worst}</span>
      </div>
      <p className="mt-2.5 font-medium font-mono text-[13px] text-display-muted leading-[normal]">
        {result.scale}
      </p>
    </section>
  );
}
