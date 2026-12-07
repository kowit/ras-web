import clsx from "clsx";
import type { ReactNode } from "react";

export type TagTone = "plain" | "live" | "done" | "stop" | "proposed";

const TONES: Record<TagTone, string> = {
  plain: "border-line-strong px-1.5 py-0.5 text-ink",
  live: "border-signal bg-signal px-1.5 py-0.5 text-on-signal",
  done: "border-ink bg-ink px-1.5 py-0.5 text-surface",
  stop: "border-transparent bg-danger px-1.5 py-0.5 text-on-danger",
  proposed: "border-dashed border-signal px-[5px] text-[10px] text-signal-text",
};

/** A small mono label: a status, or a marker such as "Proposed". */
export function Tag({
  tone,
  children,
}: {
  tone: TagTone;
  children: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "type-micro inline-flex items-center gap-1.5 whitespace-nowrap rounded-xs border",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}
