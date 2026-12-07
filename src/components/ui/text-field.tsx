"use client";

import { type ComponentProps, type ReactNode, useId } from "react";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string | null;
  /** A control shown on the same row as the input, such as its submit button. */
  action?: ReactNode;
};

export function TextField({
  label,
  hint,
  error,
  action,
  ...props
}: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <div className="mb-4 grid gap-1.5">
      <label htmlFor={id} className="type-micro text-ink-muted">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className="min-h-12 min-w-0 flex-[1_1_200px] rounded-sm border border-line-strong bg-surface px-3 py-[11px] placeholder:text-ink-muted"
          {...props}
        />
        {action}
      </div>
      {hint && (
        <p id={hintId} className="text-[13px] text-ink-muted">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p id={id} role="alert" className="mt-1.5 font-medium text-danger text-sm">
      {children}
    </p>
  );
}

export function FieldSuccess({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-2.5 font-medium text-sm text-success">
      {children}
    </p>
  );
}
