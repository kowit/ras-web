import type { ReactNode } from "react";

type WorkspaceHeadingProps = {
  title: string;
  description: string;
  action: ReactNode;
};

/** The heading of a workspace page: eyebrow, title, description and one link. */
export function WorkspaceHeading({
  title,
  description,
  action,
}: WorkspaceHeadingProps) {
  return (
    <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="type-micro text-ink-muted">Your workspace</span>
        <h1 className="type-h1 mt-1.5 mb-2">{title}</h1>
        <p className="mb-[18px] max-w-[60ch] text-ink-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
