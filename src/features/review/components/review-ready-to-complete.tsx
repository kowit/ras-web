"use client";

import { Button } from "@/components/ui/button";
import { CenteredPanel } from "@/components/ui/centered";
import { Page } from "@/components/ui/page";
import { useReadyToComplete } from "../hooks";

export function ReviewReadyToComplete() {
  const { complete, goToProjects } = useReadyToComplete();
  return (
    <Page>
      <CenteredPanel>
        <h1 className="sr-only">Complete project</h1>
        <p className="my-4">
          All modules are saved. Complete the project to calculate its score.
        </p>
        <div className="row justify-center">
          <Button variant="primary" onClick={complete}>
            Complete project
          </Button>
          <Button onClick={goToProjects}>My Projects</Button>
        </div>
      </CenteredPanel>
    </Page>
  );
}
