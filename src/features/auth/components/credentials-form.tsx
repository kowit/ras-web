import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, TextField } from "@/components/ui/text-field";

type CredentialsFormProps = {
  title: string;
  passwordAutoComplete: "current-password" | "new-password";
  action: (form: FormData) => void;
  error: string | null;
  footer?: ReactNode;
};

/** The Email address and Password form shared by Login and Register. */
export function CredentialsForm({
  title,
  passwordAutoComplete,
  action,
  error,
  footer,
}: CredentialsFormProps) {
  return (
    <div className="mx-auto my-3 max-w-[420px]">
      <h1 className="type-h1 mt-1.5 mb-[18px]">{title}</h1>
      {error && <FieldError>{error}</FieldError>}
      <form action={action} noValidate>
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete={passwordAutoComplete}
          required
        />
        <Button type="submit" variant="primary" className="w-full">
          {title}
        </Button>
      </form>
      {footer}
    </div>
  );
}
