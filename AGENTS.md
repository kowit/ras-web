<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Coding principles for this project

- Pages and screens are modular: a page reads `<Component1 />`, `<Component2 />`, and holds no logic.
- Absolutely no logic in the presentation layer. Components call one hook and render. Business rules are pure functions in `src/domain`; display mapping is in each feature's `model.ts`; behavior (stores, router) is in `hooks.ts`.
- Zustand (`src/stores`) shares global and adjacent state. No prop drilling.
- DRY and functional: pure functions, no mutation.
- Use bun for everything (`bun install`, `bun run check`).
- Never show raw underscore keys in the UI; use `src/domain/terminology.ts`. Never invent terms.
- Labels, button order and behavior come from the vetted app. Do not change them.
