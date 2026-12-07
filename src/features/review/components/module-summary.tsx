"use client";

import { Button } from "@/components/ui/button";
import { useModuleSummary } from "../hooks";

export function ModuleSummary() {
  const summary = useModuleSummary();
  return (
    <div>
      <h2
        ref={summary.headingRef}
        tabIndex={-1}
        className="type-question my-[18px] outline-none focus-visible:outline-2 focus-visible:outline-focus"
      >
        Summary
      </h2>
      <div className="flex flex-wrap items-end justify-between gap-2.5 border-line border-y py-3.5">
        <div>
          <span className="type-micro text-ink-muted">Total Score</span>
          <div className="mono mt-1.5 text-[44px] leading-none tracking-[-0.04em]">
            {summary.totalScore}
          </div>
        </div>
        <span className="mono text-ink-muted">{summary.range}</span>
      </div>
      <ol>
        {summary.answers.map((answer) => (
          <li
            key={answer.key}
            className="grid grid-cols-[24px_minmax(0,1fr)_40px] gap-2.5 border-line border-b py-2.5 text-[15px]"
          >
            <span className="mono pt-[3px] text-ink-muted text-xs">
              {answer.number}
            </span>
            <span>
              <span className="block font-medium font-mono text-[11px] text-ink-muted uppercase leading-4 tracking-[0.06em]">
                {answer.name}
              </span>
              {answer.prompt}
              <em className="mt-0.5 block font-semibold not-italic">
                {answer.answer}
              </em>
            </span>
            <b className="mono text-right font-medium">{answer.score}</b>
          </li>
        ))}
      </ol>
      {summary.hasDecision && (
        <div className="mt-3.5 border-signal border-l-2 py-1 pl-3.5">
          <span className="type-micro text-ink-muted">Decision</span>
          <p className="mt-1">
            <strong className="font-bold">{summary.decision}</strong>
          </p>
          <p className="mt-1 text-ink-muted">{summary.recommendedAction}</p>
        </div>
      )}
      <div className="row mt-5">
        <Button onClick={summary.exportCsv}>Export CSV</Button>
        <Button onClick={summary.restart}>Restart</Button>
        <Button variant="ghost" onClick={summary.backToQuestions}>
          Back to Questions
        </Button>
        <span className="flex-1" />
        <Button variant="primary" onClick={summary.askToSubmit}>
          Submit
        </Button>
      </div>
    </div>
  );
}
