"use client";

import { Button } from "@/components/ui/button";
import { CenteredPanel } from "@/components/ui/centered";
import { Page } from "@/components/ui/page";
import { useReviewUnavailable } from "../hooks";

/** Shown when the address names a project that is not in the library. */
export function ReviewUnavailable() {
  const { goToProjects } = useReviewUnavailable();
  return (
    <Page>
      <CenteredPanel>
        <h1 className="type-h2 mb-1">Project not found</h1>
        <p className="my-4 text-ink-muted">
          This project is not in your library.
        </p>
        <div className="row justify-center">
          <Button onClick={goToProjects}>Return to Projects</Button>
        </div>
      </CenteredPanel>
    </Page>
  );
}
