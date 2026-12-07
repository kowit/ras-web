import { TextLink } from "@/components/ui/text-link";
import { WorkspaceHeading } from "@/components/ui/workspace-heading";

export function AccountHeading() {
  return (
    <WorkspaceHeading
      title="My Account"
      description="Manage your profile and account security."
      action={
        <TextLink href="/projects">
          View my projects <span aria-hidden="true">→</span>
        </TextLink>
      }
    />
  );
}
