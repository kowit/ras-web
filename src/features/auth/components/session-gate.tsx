"use client";

import type { ReactNode } from "react";
import { useSessionGate } from "../hooks";

/** Shows workspace pages only to signed-in users. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { signedIn } = useSessionGate();
  return signedIn ? children : null;
}
