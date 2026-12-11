"use client";

import { TextField } from "@/components/ui/text-field";
import { useSecurityForm } from "../hooks";
import { SettingsCard } from "./settings-card";

export function SecurityForm() {
  const { notice, error, submit } = useSecurityForm();
  return (
    <SettingsCard
      title="Security"
      description="Choose a strong password to protect your account."
      submitLabel="Change password"
      onSubmit={submit}
      notice={notice}
      error={error}
    >
      <TextField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
      />
      <TextField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
      />
    </SettingsCard>
  );
}
