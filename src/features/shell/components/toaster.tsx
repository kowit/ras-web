"use client";

import { useToast } from "../hooks";

/** Brief confirmations, announced politely to screen readers. */
export function Toaster() {
  const toast = useToast();
  return (
    <div
      role="status"
      aria-live="polite"
      hidden={toast === null}
      className="-translate-x-1/2 fixed bottom-6 left-1/2 z-20 max-w-[90vw] rounded-sm bg-ink px-4 py-3 font-medium text-surface"
    >
      {toast}
    </div>
  );
}
