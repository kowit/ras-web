"use client";

import { TextLink } from "@/components/ui/text-link";
import { useLoginForm } from "../hooks";
import { CredentialsForm } from "./credentials-form";

export function LoginForm() {
  const { submit, error } = useLoginForm();
  return (
    <CredentialsForm
      title="Login"
      passwordAutoComplete="current-password"
      action={submit}
      error={error}
      footer={
        <p className="mt-3.5 text-center text-ink-muted">
          No account? <TextLink href="/register">Register</TextLink>
        </p>
      }
    />
  );
}
