import clsx from "clsx";
import type { ComponentProps } from "react";

type PageProps = ComponentProps<"div"> & { width?: "content" | "review" };

const WIDTHS = { content: "max-w-content", review: "max-w-review" };

/** Page content column, with the prototype's gutters. */
export function Page({ width = "content", className, ...props }: PageProps) {
  return (
    <div
      className={clsx(
        "mx-auto w-full px-4 pt-5 pb-8 md:px-8 md:pt-9 md:pb-14",
        WIDTHS[width],
        className,
      )}
      {...props}
    />
  );
}
