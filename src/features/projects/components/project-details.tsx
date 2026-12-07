"use client";

import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { TextField } from "@/components/ui/text-field";
import { PROJECT_NAME_MAX } from "@/domain/projects";
import { useProjectDetails } from "../hooks";
import { SavedResponse } from "./saved-response";

export function ProjectDetails({ projectId }: { projectId: string }) {
  const details = useProjectDetails(projectId);
  return (
    <Disclosure
      summary="Manage project and view saved responses"
      className="mt-1.5 border-line border-t"
    >
      <form action={details.rename} noValidate className="mt-3">
        <TextField
          key={details.name}
          label="Project name"
          name="name"
          defaultValue={details.name}
          maxLength={PROJECT_NAME_MAX}
          required
          action={<Button type="submit">Rename</Button>}
        />
      </form>
      <h4 className="type-micro mt-4 mb-1.5 text-ink-muted">Saved responses</h4>
      {!details.hasSavedModules && (
        <p className="text-ink-muted">No completed modules yet.</p>
      )}
      {details.responses.map((response) => (
        <SavedResponse key={response.key} response={response} />
      ))}
    </Disclosure>
  );
}
