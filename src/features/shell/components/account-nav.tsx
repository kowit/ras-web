"use client";

import { Button } from "@/components/ui/button";
import { useAccountNav } from "../hooks";
import { ACCOUNT_MENU_ID } from "./account-menu";
import { LoggedInAs } from "./logged-in-as";
import { NavTab } from "./nav-tab";

/** Signed-in header controls: links on wide screens, a Menu button on phones. */
export function AccountNav() {
  const nav = useAccountNav();
  return (
    <>
      <nav aria-label="Main" className="hidden gap-5 self-stretch md:flex">
        {nav.items.map((item) => (
          <NavTab key={item.href} item={item} />
        ))}
      </nav>
      <span className="hidden md:inline-flex">
        <LoggedInAs username={nav.username} />
      </span>
      <span className="hidden md:inline-flex">
        <Button size="sm" onClick={nav.logout}>
          Logout
        </Button>
      </span>
      <span className="md:hidden">
        <Button
          size="sm"
          onClick={nav.toggleMenu}
          aria-expanded={nav.menuOpen}
          aria-controls={ACCOUNT_MENU_ID}
        >
          Menu
        </Button>
      </span>
    </>
  );
}
