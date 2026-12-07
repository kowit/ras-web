import Link from "next/link";
import type { ComponentProps } from "react";

/** An underlined text link in the action color, with a 44px touch target. */
export function TextLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      className="inline-flex min-h-11 items-center gap-1 text-[15px] text-signal-text underline decoration-line-strong underline-offset-[3px]"
      {...props}
    />
  );
}
