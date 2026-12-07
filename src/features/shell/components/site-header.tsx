"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSiteHeader } from "../hooks";
import { AccountMenu } from "./account-menu";
import { AccountNav } from "./account-nav";
import { GuestNav } from "./guest-nav";

export function SiteHeader() {
  const { homeHref, signedIn } = useSiteHeader();
  return (
    <header className="sticky top-0 z-10 bg-bg">
      <div className="flex min-h-14 items-center gap-5 border-line border-b px-4 md:px-7">
        <Link
          href={homeHref}
          className="flex min-h-11 items-center gap-2.5 text-left"
        >
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-sm bg-ink font-mono font-semibold text-surface text-xs tracking-[0.02em]"
          >
            AE
          </span>
          <span>
            <b className="block font-semibold text-sm leading-[18px] tracking-[-0.01em]">
              Construction Project
            </b>
            <small className="block font-medium font-mono text-[10px] text-ink-muted uppercase leading-[14px] tracking-[0.08em]">
              Professional Project Intake
            </small>
          </span>
        </Link>
        <span className="flex-1" />
        <Suspense>{signedIn ? <AccountNav /> : <GuestNav />}</Suspense>
      </div>
      <Suspense>{signedIn && <AccountMenu />}</Suspense>
    </header>
  );
}
