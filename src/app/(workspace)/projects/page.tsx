import type { Metadata } from "next";
import { Page } from "@/components/ui/page";
import { NewProjectForm } from "@/features/projects/components/new-project-form";
import { ProjectLibrary } from "@/features/projects/components/project-library";
import { ProjectsHeading } from "@/features/projects/components/projects-heading";

export const metadata: Metadata = { title: "My Projects" };

export default function ProjectsPage() {
  return (
    <Page>
      <ProjectsHeading />
      <NewProjectForm />
      <ProjectLibrary />
    </Page>
  );
}
