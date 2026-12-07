"use client";

import { Button } from "@/components/ui/button";
import { moveFocusOnArrow } from "@/lib/arrow-focus";
import { useQuestionCard } from "../hooks";

export function QuestionCard() {
  const question = useQuestionCard();
  return (
    <div>
      <h2
        ref={question.headingRef}
        id="question-heading"
        tabIndex={-1}
        className="type-question my-[18px] outline-none focus-visible:outline-2 focus-visible:outline-focus"
      >
        {question.prompt}
      </h2>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need a legend; the question heading names this group */}
      <div
        role="group"
        aria-labelledby="question-heading"
        className="grid gap-2"
      >
        {question.options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.isSelected}
            onClick={() => question.select(option.value)}
            onKeyDown={moveFocusOnArrow}
            className="group flex min-h-14 w-full items-center gap-3.5 rounded-sm border border-line-strong bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-ink aria-pressed:border-signal aria-pressed:shadow-[inset_0_0_0_1px_var(--signal)]"
          >
            <span
              aria-hidden="true"
              className="size-5 flex-none rounded-full border-[1.5px] border-line-strong group-aria-pressed:border-[6px] group-aria-pressed:border-signal"
            />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-5 flex gap-2.5">
        <Button disabled={!question.canGoBack} onClick={question.previous}>
          Previous
        </Button>
        <Button
          variant="primary"
          className="ml-auto"
          disabled={!question.canAdvance}
          onClick={question.next}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
