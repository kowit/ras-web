"use client";

import clsx from "clsx";
import { useModuleList } from "../hooks";

const STATUS_TONES = {
  saved: "text-success",
  live: "text-signal-text",
  pending: "text-ink-muted",
};

/** The nine modules in order. It is read-only: the flow is locked to the master sequence. */
export function ModuleList() {
  const { modules, saved, startsOpen, documentsOpen } = useModuleList();
  return (
    <aside
      aria-labelledby="module-list-heading"
      className={clsx(
        "self-start rounded-md border border-line bg-surface px-3.5 py-1",
        documentsOpen && "md:col-span-full md:self-auto",
      )}
    >
      <details open={startsOpen}>
        <summary
          id="module-list-heading"
          className="type-micro flex min-h-11 cursor-pointer items-center text-ink md:pointer-events-none md:list-none md:[&::-webkit-details-marker]:hidden"
        >
          Modules
          <span className="ml-auto text-ink-muted">{saved}</span>
        </summary>
        <ol
          className={clsx(
            "mb-2",
            documentsOpen && "md:grid md:grid-cols-3 md:gap-x-5",
          )}
        >
          {modules.map((module) => (
            <li
              key={module.key}
              aria-current={module.isCurrent ? "step" : undefined}
              className="group grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-2 border-line border-t py-[9px] text-ink-muted text-sm aria-[current=step]:font-semibold aria-[current=step]:text-ink"
            >
              <span className="mono group-aria-[current=step]:text-signal-text">
                {module.position}
              </span>
              <span>{module.label}</span>
              <span
                className={clsx(
                  "font-medium font-mono text-[10px] uppercase leading-[14px] tracking-[0.08em]",
                  STATUS_TONES[module.statusTone],
                )}
              >
                {module.status}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </aside>
  );
}
