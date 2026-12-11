"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cleanProjectName, findProject, type Project } from "@/domain/projects";
import { useFocusOnChange } from "@/lib/focus";
import { useAppStore } from "@/stores/app-store-provider";
import {
  LAYOUTS,
  NAME_REQUIRED,
  projectCountLabel,
  projectHref,
  toProjectCardView,
  toProjectRowView,
  toSavedResponseViews,
} from "./model";

const nameFrom = (form: FormData): string =>
  cleanProjectName(String(form.get("name") ?? ""));

const useProject = (projectId: string): Project => {
  const project = useAppStore((state) =>
    findProject(state.projects, projectId),
  );
  if (!project) throw new Error(`Project ${projectId} is not in the library.`);
  return project;
};

/** Creates a project and opens its review, as the current app does. */
export const useNewProjectForm = () => {
  const router = useRouter();
  const create = useAppStore((state) => state.addProject);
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
  const projects = useAppStore((state) => state.projects);
  return {
    projectIds: projects.map((project) => project.id),
    count: projectCountLabel(projects.length),
    isEmpty: projects.length === 0,
    layout: useAppStore((state) => state.projectLayout),
  };
};

/** The Grid / List switch: which layout is on, and how to pick one. */
export const useLayoutSwitch = () => {
  const layout = useAppStore((state) => state.projectLayout);
  const setLayout = useAppStore((state) => state.setProjectLayout);
  return LAYOUTS.map((option) => ({
    ...option,
    pressed: option.value === layout,
    select: () => setLayout(option.value),
  }));
};

export const useProjectRow = (projectId: string) => {
  const router = useRouter();
  const updatedAt = useAppStore((state) => state.syncedAt[projectId]);
  return {
    ...toProjectRowView(useProject(projectId), updatedAt),
    open: () => router.push(projectHref(projectId)),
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
  const rename = useAppStore((state) => state.renameProjectById);
  const showToast = useAppStore((state) => state.showToast);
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
