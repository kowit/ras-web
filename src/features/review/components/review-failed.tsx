"use client";

import { Button } from "@/components/ui/button";
import { CenteredPanel } from "@/components/ui/centered";
import { Page } from "@/components/ui/page";
import { Tag } from "@/components/ui/tag";
import { useReviewFailure } from "../hooks";

export function ReviewFailed() {
  const failure = useReviewFailure();
  return (
    <Page>
      <CenteredPanel>
        <Tag tone="stop">Module Not Acceptable</Tag>
        <h1 className="sr-only">Module Not Acceptable</h1>
        <p className="mt-3.5 mb-4">
          The module <strong className="font-bold">{failure.module}</strong>{" "}
          returned a decision that is not acceptable.
        </p>
        <div className="my-[18px]">
          <span className="type-micro text-ink-muted">Module Score</span>
          <div className="mono text-[48px] text-danger leading-[1.1]">N/A</div>
        </div>
        <p className="my-4 text-ink-muted">
          Please review the module answers and correct them before re-running
          the Master PCR. Details:
        </p>
        <div className="mt-2 rounded-sm border border-line px-3.5 py-3 text-left">
          <div>
            <span className="type-micro text-ink-muted">Decision</span>
            <p className="mt-0.5 mb-2">
              <strong className="font-bold">{failure.decision}</strong>
            </p>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1 font-medium font-mono text-[13px] leading-[normal]">
            <dt className="text-ink-muted">Sentiment</dt>
            <dd>Negative</dd>
            <dt className="text-ink-muted">Total Score</dt>
            <dd>{failure.totalScore}</dd>
          </dl>
        </div>
        <div className="row mt-[18px] justify-center">
          <Button onClick={failure.returnToProjects}>Return to Projects</Button>
        </div>
      </CenteredPanel>
    </Page>
  );
}
