"use client";

import Link from "next/link";
import { useAccountNav } from "../hooks";
import { LoggedInAs } from "./logged-in-as";

export const ACCOUNT_MENU_ID = "account-menu";

const ITEM_CLASS =
  "flex min-h-12 items-center border-line border-b text-left font-medium aria-[current=page]:text-signal-text";

/** The phone menu that opens below the header. */
export function AccountMenu() {
  const nav = useAccountNav();
  return (
    <div
      id={ACCOUNT_MENU_ID}
      hidden={!nav.menuOpen}
      className="grid border-line border-b bg-bg px-4 pt-1.5 pb-3 md:hidden"
    >
      <p className="my-2">
        <LoggedInAs username={nav.username} />
      </p>
      {nav.items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={nav.closeMenu}
          aria-current={item.isCurrent ? "page" : undefined}
          className={ITEM_CLASS}
        >
          {item.label}
        </Link>
      ))}
      <button type="button" onClick={nav.logout} className={ITEM_CLASS}>
        Logout
      </button>
    </div>
  );
}
