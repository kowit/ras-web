"use client";

import { Panel } from "@/components/ui/panel";
import { useAccountProfile } from "../hooks";

export function AccountProfile() {
  const { username } = useAccountProfile();
  return (
    <Panel>
      <span className="type-micro text-ink-muted">Account</span>
      <p className="mt-1.5 mb-3.5 max-w-[60ch] text-ink-muted">
        Your personal workspace for managing project reviews.
      </p>
      <span className="type-micro text-ink-muted">Signed in as</span>
      <p className="mt-0.5 font-semibold text-[22px] leading-[normal]">
        {username}
      </p>
    </Panel>
  );
}
