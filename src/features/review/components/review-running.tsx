"use client";

import clsx from "clsx";
import { Page } from "@/components/ui/page";
import { useReviewLayout } from "../hooks";
import { DocumentsPanel } from "./documents-panel";
import { ModuleList } from "./module-list";
import { ModulePanel } from "./module-panel";
import { ReviewHeader } from "./review-header";
import { StepStrip } from "./step-strip";
import { SubmitDialog } from "./submit-dialog";

export function ReviewRunning() {
  const { documentsOpen } = useReviewLayout();
  return (
    <Page width="review">
      <ReviewHeader />
      <StepStrip />
      <div
        className={clsx(
          "grid gap-4 md:items-start",
          documentsOpen
            ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
            : "md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]",
        )}
      >
        <ModuleList />
        <ModulePanel />
        {documentsOpen && <DocumentsPanel />}
      </div>
      <SubmitDialog />
    </Page>
  );
}
