import clsx from "clsx";
import type { ComponentProps } from "react";

/** A flat surface with a hairline edge. Structure comes from lines, not shadows. */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={clsx(
        "rounded-md border border-line bg-surface p-5",
        className,
      )}
      {...props}
    />
  );
}
