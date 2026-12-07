"use client";

import { useStepStrip } from "../hooks";
import type { StepState } from "../model";

const STATES: Record<StepState, string> = {
  done: "bg-ink",
  live: "bg-signal",
  todo: "bg-line",
};

/** Nine thin segments, one per module. Decorative: the module list says the same in words. */
export function StepStrip() {
  const steps = useStepStrip();
  return (
    <div aria-hidden="true" className="mb-4 grid grid-cols-9 gap-[3px]">
      {steps.map((step) => (
        <i
          key={step.key}
          className={`h-1 rounded-[1px] ${STATES[step.state]}`}
        />
      ))}
    </div>
  );
}
