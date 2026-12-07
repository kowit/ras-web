"use client";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { TextField } from "@/components/ui/text-field";
import { PROJECT_NAME_MAX } from "@/domain/projects";
import { useNewProjectForm } from "../hooks";

export function NewProjectForm() {
  const { submit, error, inputRef } = useNewProjectForm();
  return (
    <Panel aria-labelledby="new-project-heading">
      <h2 id="new-project-heading" className="type-h2 mb-1">
        Start a new project
      </h2>
      <p className="mb-3.5 max-w-[60ch] text-ink-muted">
        Give your project a name to begin its Preliminary PCR review.
      </p>
      <form action={submit} noValidate>
        <TextField
          ref={inputRef}
          label="New project name"
          name="name"
          placeholder="Enter project name"
          maxLength={PROJECT_NAME_MAX}
          required
          error={error}
          action={
            <Button type="submit" variant="primary">
              + Create project
            </Button>
          }
        />
      </form>
    </Panel>
  );
}
