"use client";

import clsx from "clsx";
import { useLayoutSwitch } from "../hooks";

const ICONS = {
  grid: (
    <>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" />
      <rect x="9" y="2.5" width="4.5" height="4.5" />
      <rect x="2.5" y="9" width="4.5" height="4.5" />
      <rect x="9" y="9" width="4.5" height="4.5" />
    </>
  ),
  list: (
    <>
      <path d="M2.5 4h11" />
      <path d="M2.5 8h11" />
      <path d="M2.5 12h11" />
    </>
  ),
};

/** Grid / List: a hairline segmented control for the project library. */
export function LayoutSwitch() {
  const options = useLayoutSwitch();
  return (
    <fieldset className="m-0 inline-flex min-w-0 rounded-sm border border-line-strong p-0.5">
      <legend className="sr-only">Project layout</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.pressed}
          onClick={option.select}
          className={clsx(
            "type-micro inline-flex min-h-8 min-w-8 items-center gap-1.5 rounded-xs px-2.5 transition-colors",
            option.pressed
              ? "bg-ink text-surface"
              : "text-ink-muted hover:bg-surface-hover hover:text-ink",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            {ICONS[option.value]}
          </svg>
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
