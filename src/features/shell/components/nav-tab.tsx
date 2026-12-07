import Link from "next/link";
import type { NavItem } from "../model";

/** A header link, underlined in the action color on its own page. */
export function NavTab({ item }: { item: NavItem }) {
  return (
    <Link
      href={item.href}
      aria-current={item.isCurrent ? "page" : undefined}
      className="-mb-px flex min-w-0 items-center border-transparent border-b-2 font-medium text-ink-muted text-sm aria-[current=page]:border-signal aria-[current=page]:text-signal-text"
    >
      {item.label}
    </Link>
  );
}
