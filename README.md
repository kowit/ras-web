# ras-web

A Next.js shell of the RAS (Risk Assessment and Scoring) app: the approved clickable prototype translated screen for screen, with no API calls. Everything runs in memory with the prototype's sample projects.

## Run

```bash
bun install
bun run dev      # http://localhost:9999
bun run check    # lint (Biome) + type-check + tests
bun run build
```

The `dev`, `build` and `start` scripts run Next.js on the bun runtime (`bun --bun`). Plain Node older than 22.12 fails in the Tailwind loader with "require() of ES Module ... magic-string".

Register or log in with any username and password. The fake session, projects and answers are saved in the browser (localStorage), so a refresh keeps them; clearing site data resets the demo.

## Toolset

Bun · Next.js 16 (App Router, React Compiler) · React 19 · TypeScript 7 · Tailwind CSS 4 · Zustand 5 · Biome 2 · `bun test` · Geist and Geist Mono.

## The flow (same as the current app)

| Route                   | Screen                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| `/`                     | Landing, with Login and Register                                                                       |
| `/login`, `/register`   | Username and password; Login continues to `?next=`                                                     |
| `/projects`             | My Projects: start a new project, project library, rename, saved responses                             |
| `/projects/[projectId]` | The master flow: nine modules in a locked order → summary → Submit → next module → Master PCR Complete |
| `/account`              | My Account: profile details and security                                                               |

Workspace routes need a session; visitors are sent to Login and brought back.

Labels, button order and behavior match the current app. The decision trees in `src/data/trees` are unchanged copies of the backend's JSON files, and the Preliminary PCR Score is still the plain sum of module scores.

## Architecture

```
src/
  app/          Routes. A page only composes components: <ProjectsHeading /> <NewProjectForm /> <ProjectLibrary />
  domain/       Business rules as pure functions. No React, no stores.
  stores/       Zustand stores: shared state plus actions that call domain functions.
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

- **No API.** Login and Register accept any non-empty username and password; data is saved only in the browser.
- **Export CSV** shows the prototype's message and downloads nothing yet.
- **Save states** show only Saved and Pending; Saving and Error need a real API.
- **Landing quick links** show "requires login" and open Login, as in the prototype.
- **Contract Review** uses the Construction Documents tree, as the current backend does.
- **Documents panel** is a proposed feature, marked "Proposed" on screen. Its pages are sample placeholders.
- **Theme switch.** The prototype switches theme from its own toolbar, outside the app. Here it sits in the page footer so the header matches the prototype.
- **Field theme and risk tags** from the design system are not included.
