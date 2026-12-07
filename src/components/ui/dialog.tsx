"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";

type DialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions: ReactNode;
};

/** A modal confirmation built on the native dialog: focus trap and Esc come for free. */
export function Dialog({
  open,
  title,
  onClose,
  children,
  actions,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-lg border border-line-strong bg-surface p-[22px] text-ink backdrop:bg-[color-mix(in_srgb,var(--ink)_45%,transparent)]"
    >
      <h2 id={titleId} className="type-h2 mb-1">
        {title}
      </h2>
      <p className="mt-1.5 mb-[18px] text-ink-muted">{children}</p>
      <div className="flex flex-wrap justify-end gap-2.5">{actions}</div>
    </dialog>
  );
}
