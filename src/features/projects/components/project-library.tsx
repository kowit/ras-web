"use client";

import { useProjectLibrary } from "../hooks";
import { ProjectCard } from "./project-card";

export function ProjectLibrary() {
  const { projectIds, count, isEmpty } = useProjectLibrary();
  return (
    <section aria-labelledby="project-library-heading">
      <div className="mt-7 mb-3 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 id="project-library-heading" className="type-h2 mb-1">
            Project library
          </h2>
          <p className="max-w-[60ch] text-ink-muted">
            Your reviews, all in one place.
          </p>
        </div>
        <span className="type-micro text-ink-muted">{count}</span>
      </div>
      {isEmpty ? (
        <div className="border-line-strong border-y border-dashed py-10 text-center text-ink-muted">
          <h3 className="type-h3">No projects yet</h3>
          <p>Create your first project above to start a review.</p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {projectIds.map((projectId) => (
            <ProjectCard key={projectId} projectId={projectId} />
          ))}
        </ul>
      )}
    </section>
  );
}
