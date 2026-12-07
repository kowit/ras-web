"use client";

import { Meter } from "@/components/ui/meter";
import { useFlowProgress } from "../hooks";

export function FlowProgress() {
  const progress = useFlowProgress();
  return (
    <div className="mb-2 grid gap-1.5">
      <Meter percent={progress.percent} />
      <span className="mono text-ink-muted text-xs">{progress.text}</span>
    </div>
  );
}
