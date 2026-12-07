"use client";

import { useThemeToggle } from "../hooks";

/** Switches between the device setting (Auto), Light and Dark. */
export function ThemeToggle() {
  const { label, cycle } = useThemeToggle();
  return (
    <button
      type="button"
      onClick={cycle}
      className="type-micro min-h-10 rounded-sm border border-line px-2.5 text-ink-muted hover:border-ink"
    >
      {label}
    </button>
  );
}
