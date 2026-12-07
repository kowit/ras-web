import type { ComponentProps, ReactNode } from "react";

type DisclosureProps = ComponentProps<"details"> & { summary: ReactNode };

/** A native show/hide section with a link-styled summary. */
export function Disclosure({ summary, children, ...props }: DisclosureProps) {
  return (
    <details {...props}>
      <summary className="flex min-h-11 cursor-pointer items-center text-[15px] text-signal-text underline decoration-line-strong underline-offset-[3px]">
        {summary}
      </summary>
      {children}
    </details>
  );
}
