"use client";

import { Button } from "@/components/ui/button";
import { Meter } from "@/components/ui/meter";
import { Tag } from "@/components/ui/tag";
import { useProjectCard } from "../hooks";
import { ProjectDetails } from "./project-details";

export function ProjectCard({ projectId }: { projectId: string }) {
  const card = useProjectCard(projectId);
  return (
    <li className="rounded-md border border-line bg-surface px-[18px] py-4 transition-colors hover:border-ink">
      <div className="mb-3 flex items-start justify-between gap-3">
        <Tag tone={card.status.tone}>{card.status.label}</Tag>
        <span className="type-micro text-ink-muted">{card.meta}</span>
      </div>
      <h3 className="type-h3 mb-2.5 text-[19px]">{card.name}</h3>
      <div className="flex items-baseline justify-between text-sm">
        <span className="type-micro text-ink-muted">Review progress</span>
        <span className="mono">{card.progressText}</span>
      </div>
      <Meter percent={card.progressPercent} progress={card.progress} />
      <div className="row mt-3.5">
        <Button size="sm" variant={card.status.openVariant} onClick={card.open}>
          {card.status.open} <span aria-hidden="true">→</span>
          <span className="sr-only"> {card.name}</span>
        </Button>
      </div>
      <ProjectDetails projectId={projectId} />
    </li>
  );
}
