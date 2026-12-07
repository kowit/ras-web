import { TextLink } from "@/components/ui/text-link";
import { WorkspaceHeading } from "@/components/ui/workspace-heading";

export function ProjectsHeading() {
  return (
    <WorkspaceHeading
      title="My Projects"
      description="Pick up where you left off or start a new review."
      action={
        <TextLink href="/account">
          Account settings <span aria-hidden="true">→</span>
        </TextLink>
      }
    />
  );
}
