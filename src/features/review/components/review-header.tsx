"use client";

import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { DOCUMENTS_BUTTON_ID, useReviewHeader } from "../hooks";

export function ReviewHeader() {
  const header = useReviewHeader();
  return (
    <div className="mb-3.5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="type-micro text-ink-muted">{header.projectName}</span>
        <h1 className="type-h1 mt-1.5 mb-2 text-[24px] leading-[30px] md:text-[28px] md:leading-[34px]">
          {header.title}
          <span className="sr-only">, {header.projectName}</span>
        </h1>
      </div>
      <div className="row">
        <span className="mono text-ink-muted">{header.progress}</span>
        <Button
          id={DOCUMENTS_BUTTON_ID}
          aria-expanded={header.documentsOpen}
          onClick={header.toggleDocuments}
        >
          Documents <Tag tone="proposed">Proposed</Tag>
        </Button>
        <Button variant="primary" onClick={header.saveAndExit}>
          Save and exit
        </Button>
      </div>
    </div>
  );
}
