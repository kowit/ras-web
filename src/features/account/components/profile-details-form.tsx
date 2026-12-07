"use client";

import { TextField } from "@/components/ui/text-field";
import { useProfileForm } from "../hooks";
import { SettingsCard } from "./settings-card";

export function ProfileDetailsForm() {
  const { username, email, notice, submit } = useProfileForm();
  return (
    <SettingsCard
      title="Profile details"
      description="Keep your contact information up to date."
      submitLabel="Save email"
      action={submit}
      notice={notice}
    >
      <TextField
        label="Username"
        value={username}
        readOnly
        hint="Your username cannot be changed here."
      />
      <TextField
        key={email}
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        defaultValue={email}
      />
    </SettingsCard>
  );
}
