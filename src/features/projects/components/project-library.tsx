"use client";

import { useProjectLibrary } from "../hooks";
import { LayoutSwitch } from "./layout-switch";
import { ProjectCard } from "./project-card";
import { ProjectRow, ROW_COLUMNS } from "./project-row";

/** The List layout's column names; each row also names its cells for screen readers. */
function ListHeader() {
  return (
    <div
      aria-hidden="true"
      className={`type-micro hidden border-line-strong border-b pb-2 text-ink-muted md:grid md:px-3 ${ROW_COLUMNS}`}
    >
      <span>Project</span>
      <span>Status</span>
      <span>Review progress</span>
      <span>Score</span>
      <span>Updated</span>
      <span />
    </div>
  );
}

export function ProjectLibrary() {
  const { projectIds, count, isEmpty, layout } = useProjectLibrary();
  return (
    <section aria-labelledby="project-library-heading">
      <div className="mt-7 mb-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="project-library-heading" className="type-h2 mb-1">
            Project library
          </h2>
          <p className="max-w-[60ch] text-ink-muted">
            Your reviews, all in one place.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="type-micro text-ink-muted">{count}</span>
          {!isEmpty && <LayoutSwitch />}
        </div>
      </div>
      {isEmpty ? (
        <div className="border-line-strong border-y border-dashed py-10 text-center text-ink-muted">
          <h3 className="type-h3">No projects yet</h3>
          <p>Create your first project above to start a review.</p>
        </div>
      ) : layout === "list" ? (
        <>
          <ListHeader />
          <ul>
            {projectIds.map((projectId) => (
              <ProjectRow key={projectId} projectId={projectId} />
            ))}
          </ul>
        </>
      ) : (
        <ul className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
          {projectIds.map((projectId) => (
            <ProjectCard key={projectId} projectId={projectId} />
          ))}
        </ul>
      )}
    </section>
  );
}
