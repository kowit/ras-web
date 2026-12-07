"use client";

import { useGuestNav } from "../hooks";
import { NavTab } from "./nav-tab";

export function GuestNav() {
  const { items } = useGuestNav();
  return (
    <nav aria-label="Main" className="flex min-w-0 gap-5 self-stretch">
      {items.map((item) => (
        <NavTab key={item.href} item={item} />
      ))}
    </nav>
  );
}
