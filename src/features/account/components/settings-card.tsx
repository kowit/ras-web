import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { FieldError, FieldSuccess } from "@/components/ui/text-field";

type SettingsCardProps = {
  title: string;
  description: string;
  submitLabel: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  notice: string | null;
  /** Why the action was refused, if it was. */
  error?: string | null;
  children: ReactNode;
};

/** A titled settings form with one action and its confirmation message. */
export function SettingsCard({
  title,
  description,
  submitLabel,
  onSubmit,
  notice,
  error,
  children,
}: SettingsCardProps) {
  return (
    <Panel aria-label={title}>
      <h2 className="type-h2 mb-1">{title}</h2>
      <p className="mb-[18px] max-w-[60ch] text-ink-muted">{description}</p>
      <form onSubmit={onSubmit} noValidate>
        {children}
        <Button type="submit">{submitLabel}</Button>
      </form>
      {notice && <FieldSuccess>{notice}</FieldSuccess>}
      {error && <FieldError>{error}</FieldError>}
    </Panel>
  );
}
