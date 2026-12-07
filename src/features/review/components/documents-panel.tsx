"use client";

import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { useDocumentsPanel } from "../hooks";
import { DocumentSheet } from "./document-sheet";

/** PROPOSED feature (not in the current app): read a project document beside the question. */
export function DocumentsPanel() {
  const panel = useDocumentsPanel();
  return (
    <aside
      aria-labelledby="documents-heading"
      onKeyDown={panel.closeOnEscape}
      className="-order-1 grid min-w-0 content-start gap-2.5 rounded-md border border-line bg-surface p-4 md:order-none"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div>
          <Tag tone="proposed">Proposed</Tag>
          <h2
            ref={panel.headingRef}
            id="documents-heading"
            tabIndex={-1}
            className="type-h2 mt-1.5 mb-1 outline-none focus-visible:outline-2 focus-visible:outline-focus"
          >
            Documents
          </h2>
        </div>
        <Button size="sm" onClick={panel.close}>
          Close
        </Button>
      </div>
      <label htmlFor="document-select" className="type-micro text-ink-muted">
        Document
      </label>
      <select
        id="document-select"
        value={panel.active}
        onChange={(event) => panel.choose(event.target.value)}
        className="min-h-12 w-full rounded-sm border border-line-strong bg-surface p-2.5 text-[15px]"
      >
        {panel.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div
        role="toolbar"
        aria-label="Page and zoom"
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          size="sm"
          disabled={!panel.canPageBack}
          onClick={panel.previousPage}
        >
          Previous page
        </Button>
        <span className="mono min-w-11 text-center text-[13px]">
          {panel.pageLabel}
        </span>
        <Button
          size="sm"
          disabled={!panel.canPageForward}
          onClick={panel.nextPage}
        >
          Next page
        </Button>
        <span className="flex-1" />
        <Button
          size="sm"
          aria-label="Zoom out"
          disabled={!panel.canZoomOut}
          onClick={panel.zoomOut}
        >
          −
        </Button>
        <span
          aria-live="polite"
          className="mono min-w-11 text-center text-[13px]"
        >
          {panel.zoomLabel}
        </span>
        <Button
          size="sm"
          aria-label="Zoom in"
          disabled={!panel.canZoomIn}
          onClick={panel.zoomIn}
        >
          +
        </Button>
      </div>
      <section
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
        tabIndex={0}
        aria-label="Page view, scroll to pan"
        className="max-h-[420px] overflow-auto rounded-sm border border-line bg-surface-sunken p-3"
      >
        <DocumentSheet />
      </section>
      <p className="text-[13px] text-ink-muted">{panel.note}</p>
    </aside>
  );
}
