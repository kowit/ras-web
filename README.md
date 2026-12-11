# ras-web

A Next.js version of the RAS (Risk Assessment and Scoring) app: the approved clickable prototype translated screen for screen, with accounts and projects stored in Supabase.

## Run

```bash
bun install
bun run dev      # http://localhost:9999
bun run check    # lint (Biome) + type-check + tests
bun run build
```

The `dev`, `build` and `start` scripts run Next.js on the bun runtime (`bun --bun`). Plain Node older than 22.12 fails in the Tailwind loader with "require() of ES Module ... magic-string".

Copy `.env.example` to `.env.local` and fill in the Supabase URL and publishable key.

Register and log in with an email address and a password of at least 6 characters (Supabase Auth; email confirmation is off for now). Each new account starts with the prototype's three sample projects. Projects are saved to Supabase; the theme and a review's unsaved answers stay in the browser (localStorage).

## Supabase

- `src/lib/supabase/`: the browser client, the server client, the proxy's session refresh, and the data layer (`account.ts`, `projects.ts`, `rows.ts`). Stores call the data layer; components never do.
- `src/proxy.ts`: refreshes the auth session on each request and redirects by the rules in `authRedirect` (`src/domain/session.ts`): visitors on `/projects` or `/account` go to Login, signed-in users on `/`, `/login` or `/register` go to My Projects.
- `src/lib/supabase/dal.ts`: the server's own check. Workspace pages call `verifySession()`; the root layout calls `loadInitialSession()` to start the store with the verified user and their projects.
- `supabase/migrations/`: the schema. `users` (one row per auth user; `username` and `email` both equal the login email) and `projects`, each with RLS so a user reaches only their own rows.

## Toolset

Bun · Next.js 16 (App Router, React Compiler) · React 19 · TypeScript 7 · Tailwind CSS 4 · Zustand 5 · Biome 2 · `bun test` · Geist and Geist Mono.

## The flow (same as the current app)

| Route                   | Screen                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| `/`                     | Landing, with Login and Register                                                                       |
| `/login`, `/register`   | Email address and password; Login continues to `?next=`                                                |
| `/projects`             | My Projects: start a new project, project library, rename, saved responses                             |
| `/projects/[projectId]` | The master flow: nine modules in a locked order → summary → Submit → next module → Master PCR Complete |
| `/account`              | My Account: profile details and security                                                               |

Workspace routes need a session; visitors are sent to Login and brought back. Signed-in users skip the landing, Login and Register pages.

Labels, button order and behavior match the current app. The decision trees in `src/data/trees` are unchanged copies of the backend's JSON files, and the Preliminary PCR Score is still the plain sum of module scores.

## Architecture

```
src/
  app/          Routes. A page only composes components: <ProjectsHeading /> <NewProjectForm /> <ProjectLibrary />
  domain/       Business rules as pure functions. No React, no stores.
  stores/       One Zustand store made of slices (session, projects, review, documents, theme, ui),
                created per request by AppStoreProvider, the app's only provider. Read it with useAppStore.
  features/     One folder per area (shell, landing, auth, projects, account, review)
    model.ts      Pure functions that turn domain data into what a screen shows
    hooks.ts      Behavior: reads stores and the router, returns values and handlers
    components/   Presentation only: call one hook, render the result
  components/ui Shared primitives (Button, Panel, TextField, Dialog...)
  data/         Decision trees and sample projects
  lib/          Small generic helpers
```

Rules this code follows:

- **No logic in presentation.** A component calls its hook and renders. Decisions, formatting and navigation live in `domain/`, `model.ts` and `hooks.ts`.
- **No prop drilling.** Feature components take no data props (a list item takes only its id). Each reads what it needs through its hook.
- **Functional and DRY.** Domain functions are pure and return new values; stores never mutate. Shared form shells (`CredentialsForm`, `SettingsCard`) avoid repeats.
- **Design tokens in one place.** `src/app/globals.css` holds the Blueprint palette, written once with `light-dark()`. Light and dark follow the device, and the switch in the footer overrides it.
- **Terminology.** Raw tree keys never reach the screen. `domain/terminology.ts` holds the sourced short names; unconfirmed ones fall back to the full question text.
- **Accessibility.** WCAG 2.2 AA: every screen passed an axe scan in light and dark, on desktop and phone widths.

## What is stubbed or different from the prototype

- **Email is the username.** People register and log in with an email address and password, and the email is stored as their username, as the team decided.
- **Save errors** are logged to the console only: the app has no vetted wording for them yet.
- **Export CSV** shows the prototype's message and downloads nothing yet.
- **Save states** show only Saved and Pending; Saving and Error need a real API.
- **Landing quick links** show "requires login" and open Login, as in the prototype.
- **Contract Review** uses the Construction Documents tree, as the current backend does.
- **Documents panel** is a proposed feature, marked "Proposed" on screen. Its pages are sample placeholders.
- **Theme switch.** The prototype switches theme from its own toolbar, outside the app. Here it sits in the page footer so the header matches the prototype.
- **Field theme and risk tags** from the design system are not included.
