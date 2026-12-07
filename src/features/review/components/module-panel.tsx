"use client";

import { useModulePanel } from "../hooks";
import { FlowProgress } from "./flow-progress";
import { ModuleSummary } from "./module-summary";
import { QuestionCard } from "./question-card";

export function ModulePanel() {
  const { showSummary } = useModulePanel();
  return (
    <section className="rounded-md border border-line bg-surface p-[18px] md:px-7 md:py-6">
      <p className="mb-3.5 text-[13px] text-ink-muted">
        This flow is locked to the master sequence — modules advance
        automatically.
      </p>
      <FlowProgress />
      {showSummary ? <ModuleSummary /> : <QuestionCard />}
    </section>
  );
}
