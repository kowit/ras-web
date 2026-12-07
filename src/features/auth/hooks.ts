"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { hasCredentials, loginPath, safeDestination } from "@/domain/session";
import { useSessionStore } from "@/stores/session-store";
import { useUiStore } from "@/stores/ui-store";

const field = (form: FormData, name: string): string =>
  String(form.get(name) ?? "");

/** Signs in with any username and password (no API yet), then opens `destination`. */
const useCredentialsForm = (destination: string, failure: string) => {
  const router = useRouter();
  const signIn = useSessionStore((state) => state.signIn);
  const [error, setError] = useState<string | null>(null);
  return {
    error,
    submit: (form: FormData) => {
      const username = field(form, "username");
      if (!hasCredentials(username, field(form, "password"))) {
        setError(failure);
        return;
      }
      signIn(username);
      router.push(destination);
    },
  };
};

export const useLoginForm = () =>
  useCredentialsForm(
    safeDestination(useSearchParams().get("next")),
    "Login failed",
  );

export const useRegisterForm = () =>
  useCredentialsForm(safeDestination(null), "Register failed");

/** Workspace pages need a session: visitors are sent to Login and brought back after. */
export const useSessionGate = () => {
  const router = useRouter();
  const pathname = usePathname();
  const signedIn = useSessionStore((state) => state.username !== null);
  const ready = useUiStore((state) => state.ready);

  useEffect(() => {
    if (ready && !signedIn) router.replace(loginPath(pathname));
  }, [ready, signedIn, pathname, router]);

  return { signedIn };
};
