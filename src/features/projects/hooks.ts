"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cleanProjectName, findProject, type Project } from "@/domain/projects";
import { useFocusOnChange } from "@/lib/focus";
import { useProjectsStore } from "@/stores/projects-store";
import { useUiStore } from "@/stores/ui-store";
import {
  NAME_REQUIRED,
  projectCountLabel,
  projectHref,
  toProjectCardView,
  toSavedResponseViews,
} from "./model";

const nameFrom = (form: FormData): string =>
  cleanProjectName(String(form.get("name") ?? ""));

const useProject = (projectId: string): Project => {
  const project = useProjectsStore((state) =>
    findProject(state.projects, projectId),
  );
  if (!project) throw new Error(`Project ${projectId} is not in the library.`);
  return project;
};

/** Creates a project and opens its review, as the current app does. */
export const useNewProjectForm = () => {
  const router = useRouter();
  const create = useProjectsStore((state) => state.create);
  const [error, setError] = useState<string | null>(null);
  return {
    error,
    /** Focus returns to the name field when the form shows an error. */
    inputRef: useFocusOnChange<HTMLInputElement>(error ?? ""),
    submit: (form: FormData) => {
      const name = nameFrom(form);
      if (name) router.push(projectHref(create(name)));
      else setError(NAME_REQUIRED);
    },
  };
};

export const useProjectLibrary = () => {
  const projects = useProjectsStore((state) => state.projects);
  return {
    projectIds: projects.map((project) => project.id),
    count: projectCountLabel(projects.length),
    isEmpty: projects.length === 0,
  };
};

export const useProjectCard = (projectId: string) => {
  const router = useRouter();
  return {
    ...toProjectCardView(useProject(projectId)),
    open: () => router.push(projectHref(projectId)),
  };
};

export const useProjectDetails = (projectId: string) => {
  const project = useProject(projectId);
  const rename = useProjectsStore((state) => state.rename);
  const showToast = useUiStore((state) => state.showToast);
  const responses = toSavedResponseViews(project);
  return {
    name: project.name,
    rename: (form: FormData) => {
      const name = nameFrom(form);
      if (!name) return;
      rename(projectId, name);
      showToast("Renamed");
    },
    responses,
    hasSavedModules: project.modules.length > 0,
  };
};
