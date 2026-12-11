"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { hasCredentials, safeDestination } from "@/domain/session";
import { useAppStore } from "@/stores/app-store-provider";

const field = (form: FormData, name: string): string =>
  String(form.get(name) ?? "");

type Authenticate = (email: string, password: string) => Promise<boolean>;

/** Signs in or registers through Supabase, then opens `destination`. */
const useCredentialsForm = (
  authenticate: Authenticate,
  destination: string,
  failure: string,
) => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  return {
    error,
    submit: async (form: FormData) => {
      const email = field(form, "email").trim();
      const password = field(form, "password");
      const ok =
        hasCredentials(email, password) &&
        (await authenticate(email, password).catch(() => false));
      if (!ok) return setError(failure);
      router.push(destination);
      // Drop pages the router cached while signed out.
      router.refresh();
    },
  };
};

export const useLoginForm = () =>
  useCredentialsForm(
    useAppStore((state) => state.signIn),
    safeDestination(useSearchParams().get("next")),
    "Login failed",
  );

export const useRegisterForm = () =>
  useCredentialsForm(
    useAppStore((state) => state.register),
    safeDestination(null),
    "Register failed",
  );

/**
 * Workspace pages render only while someone is signed in. This is not the
 * guard (the proxy and verifySession are): it keeps a page from drawing
 * without data for the moment between signing out and leaving it.
 */
export const useSessionGate = () => ({
  signedIn: useAppStore((state) => state.userId !== null),
});
