import clsx from "clsx";
import type { ComponentProps } from "react";

type Variant = "secondary" | "primary" | "ghost";
type Size = "md" | "sm";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-sm border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

const VARIANTS: Record<Variant, string> = {
  secondary: "border-line-strong bg-transparent hover:border-ink",
  primary:
    "border-signal bg-signal text-on-signal hover:border-signal-hover hover:bg-signal-hover",
  ghost: "border-transparent bg-transparent text-signal-text",
};

const SIZES: Record<Size, string> = {
  md: "min-h-12 px-[18px] text-[15px]",
  sm: "min-h-10 px-3 text-sm",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(BASE, VARIANTS[variant], SIZES[size], className)}
      {...props}
    />
  );
}
