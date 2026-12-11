import { persist } from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import { savedInBrowser } from "@/lib/persist";
import type { InitialSession } from "@/lib/supabase/rows";
import { createDocumentsSlice, type DocumentsSlice } from "./slices/documents";
import { createProjectsSlice, type ProjectsSlice } from "./slices/projects";
import { createReviewSlice, type ReviewSlice } from "./slices/review";
import { createSessionSlice, type SessionSlice } from "./slices/session";
import { applyTheme, createThemeSlice, type ThemeSlice } from "./slices/theme";
import { createUiSlice, type UiSlice } from "./slices/ui";

export type AppState = SessionSlice &
  ProjectsSlice &
  ReviewSlice &
  DocumentsSlice &
  ThemeSlice &
  UiSlice;

export type AppStore = ReturnType<typeof createAppStore>;

/**
 * The one client store, made once per request on the server and once in the
 * browser (see AppStoreProvider), so no user's data is ever shared.
 * It starts from the server's verified session, so the first paint is right.
 * The browser keeps the theme, unsaved review answers and the library layout.
 */
export const createAppStore = ({ user, projects, syncedAt }: InitialSession) =>
  createStore<AppState>()(
    persist(
      (...args) => ({
        ...createSessionSlice(...args),
        ...createProjectsSlice(...args),
        ...createReviewSlice(...args),
        ...createDocumentsSlice(...args),
        ...createThemeSlice(...args),
        ...createUiSlice(...args),
        userId: user?.userId ?? null,
        email: user?.email ?? "",
        projects,
        syncedAt,
      }),
      {
        ...savedInBrowser(
          "app",
          ({ theme, flows, failures, projectLayout }: AppState) => ({
            theme,
            flows,
            failures,
            projectLayout,
          }),
        ),
        onRehydrateStorage: () => (state) =>
          applyTheme(state?.theme ?? "system"),
      },
    ),
  );
