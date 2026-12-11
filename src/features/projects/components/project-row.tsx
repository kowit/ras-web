"use client";

import { Button } from "@/components/ui/button";
import { Meter } from "@/components/ui/meter";
import { Tag } from "@/components/ui/tag";
import { useProjectRow } from "../hooks";
import { ProjectDetails } from "./project-details";

/** Column widths shared by the List header and its rows. */
export const ROW_COLUMNS =
  "md:grid md:grid-cols-[minmax(0,2.4fr)_8.5rem_minmax(0,1.5fr)_4.5rem_6.5rem_10.5rem] md:items-center md:gap-5";

/** One project in the List layout: the card's facts in a single dense row. */
export function ProjectRow({ projectId }: { projectId: string }) {
  const row = useProjectRow(projectId);
  return (
    <li className="border-line border-b py-3 transition-colors hover:bg-surface-hover md:px-3">
      <div
        className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${ROW_COLUMNS}`}
      >
        <div className="order-1 min-w-0 flex-1 basis-[55%] md:order-none md:basis-auto">
          <h3 className="truncate font-medium text-[16px]">{row.name}</h3>
          <p className="type-micro truncate text-ink-muted">{row.meta}</p>
        </div>
        <div className="order-2 md:order-none">
          <span className="sr-only">Status: </span>
          <Tag tone={row.status.tone}>{row.status.label}</Tag>
        </div>
        <div className="order-3 min-w-0 flex-1 basis-[40%] md:order-none md:basis-auto">
          <span className="sr-only">Review progress: </span>
          <span className="mono text-sm">{row.progressText}</span>
          <Meter percent={row.progressPercent} progress={row.progress} />
        </div>
        <div className="mono order-5 basis-auto text-sm md:order-none">
          <span className="sr-only">Score: </span>
          <span className="type-micro mr-1.5 text-ink-muted md:hidden">
            Score
          </span>
          {row.score ?? <span className="text-ink-muted">—</span>}
        </div>
        <div className="mono order-6 text-ink-muted text-sm md:order-none">
          <span className="sr-only">Updated: </span>
          <span className="type-micro mr-1.5 md:hidden">Updated</span>
          {row.updated ?? "—"}
        </div>
        <div className="order-4 md:order-none md:justify-self-end">
          <Button size="sm" variant={row.status.openVariant} onClick={row.open}>
            {row.status.open} <span aria-hidden="true">→</span>
            <span className="sr-only"> {row.name}</span>
          </Button>
        </div>
      </div>
      <ProjectDetails projectId={projectId} />
    </li>
  );
}
