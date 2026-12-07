"use client";

import { useRegisterForm } from "../hooks";
import { CredentialsForm } from "./credentials-form";

export function RegisterForm() {
  const { submit, error } = useRegisterForm();
  return (
    <CredentialsForm
      title="Register"
      passwordAutoComplete="new-password"
      action={submit}
      error={error}
    />
  );
}
