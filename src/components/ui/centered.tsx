import clsx from "clsx";
import type { ComponentProps } from "react";

/** A narrow, centered column for end-of-flow screens. */
export function Centered({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={clsx("mx-auto my-2 max-w-[560px] text-center", className)}
      {...props}
    />
  );
}

/** The same column drawn as a panel. */
export function CenteredPanel(props: ComponentProps<"div">) {
  return (
    <Centered
      className="rounded-md border border-line bg-surface p-5"
      {...props}
    />
  );
}
