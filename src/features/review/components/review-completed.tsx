"use client";

import { Button } from "@/components/ui/button";
import { Centered } from "@/components/ui/centered";
import { Page } from "@/components/ui/page";
import { useReviewResult } from "../hooks";
import { ScoreDisplay } from "./score-display";

export function ReviewCompleted() {
  const result = useReviewResult();
  return (
    <Page>
      <Centered>
        <span
          aria-hidden="true"
          className="mb-2.5 inline-grid size-14 place-items-center rounded-full border border-success text-success"
        >
          <svg
            aria-hidden="true"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
        <h1 className="type-h1 mt-1.5 mb-2">Master PCR Complete</h1>
        <p className="mx-auto mb-[18px] max-w-[60ch] text-ink-muted">
          {result.projectName}
        </p>
        <ScoreDisplay />
        <div className="row mt-5 justify-center">
          <Button variant="primary" onClick={result.goToProjects}>
            My Projects
          </Button>
        </div>
      </Centered>
    </Page>
  );
}
