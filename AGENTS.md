<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:modern-one-rules -->

## Modern One — Mandatory Architecture & Documentation Rules

Every AI coding agent working in this repository **MUST** strictly follow these rules on **every** task:

1. **Modular-First Architecture**
   - Every feature or mini-app must be built as an isolated module under `src/modules/<module-name>/` (UI, server actions, helpers, types) with thin App Router entrypoints under `src/app/`.
   - Mini-app visibility and access control must go through `src/config/apps.ts` and `requireAppEnabled()` in `src/lib/app-guard.ts`.

2. **Mandatory Memory Bank Documentation Sync (REQUIRED on EVERY code change)**
   All project documentation lives inside the `memory-bank/` directory. Before making changes, read the relevant files in `memory-bank/`. Whenever you add, edit, rename, hide/show, or delete any module, feature, route, server action, helper, or database function, you **MUST** update BOTH files in the same turn/commit:
   - **`memory-bank/MODULES.md`**: Update the module inventory table (path, route, status, description) and append a clear entry to the Changelog.
   - **`memory-bank/FUNCTIONS.md`**: Update the function inventory (function name, file path, type/signature, and concise purpose) for every added, modified, or removed function (including Postgres functions/triggers).
   - A coding task is **NOT complete** until both `memory-bank/MODULES.md` and `memory-bank/FUNCTIONS.md` accurately reflect the codebase.

3. **Design & Database Conventions**
   - **Theme**: Maintain the modern black-and-white (Light & Dark monochrome) design system defined in `src/app/globals.css`. Avoid introducing arbitrary saturated accent colors unless explicitly requested.
   - **Supabase**: Always enable RLS on every table in exposed schemas (`public`), never expose `service_role` keys to the client, and keep `SECURITY DEFINER` helpers in the non-exposed `private` schema.

<!-- END:modern-one-rules -->
