# Repository Guidelines

## Project Structure & Module Organization
This is a minimal SvelteKit + TypeScript app.

- `src/routes/`: route components (`+page.svelte`, `+layout.svelte`) and route-local logic.
- `src/lib/`: shared code and assets used across routes.
- `src/lib/components/ui/`: shadcn-svelte UI primitives (for example `button`).
- `src/lib/components/dashboard/dashboard-shell.svelte`: reusable dashboard shell layout (sidebar, topbar, content slots).
- `src/routes/dashboard/+layout.svelte`, `src/routes/dashboard/+layout.server.ts`: persistent dashboard template wrapper for all `/dashboard/*` pages.
- `src/lib/utils.ts`: shared utility helpers such as `cn()`.
- `src/lib/assets/`: reusable static assets imported by components.
- `src/app.css`: global Tailwind v4 + shadcn theme tokens.
- `static/`: files served as-is from the web root (for example `robots.txt`).
- Root config: `svelte.config.js`, `vite.config.ts`, `tsconfig.json`.
- UI config: `components.json` (shadcn-svelte aliases and theme base color).
- Shadcn reference index: `shadcn-component.md` (copied from official `llms.txt`).
- Sidebar reference: `sidebar.md` (canonical sidebar architecture, menu data model, and nested accordion flow).
- Endpoint reference: `endpoint.md` (canonical route/API/action list for AI and contributors).
- API contract reference: `api-contract.md` (required response envelope and error codes).
- DB config: `src/lib/server/db/config.ts`, `src/lib/server/db/client.ts`.
- Drizzle config: `drizzle.config.ts`, `src/lib/server/db/schema.ts`, `src/lib/server/db/drizzle.ts`.
- Service layer: `src/lib/server/services/auth.service.ts`, `src/lib/server/services/user.service.ts`.
- Cache layer: `src/lib/server/cache/config.ts`, `src/lib/server/cache/client.ts`, `src/lib/server/cache/users-cache.ts`.
- Environment files: `.env.local` (dev) and `.env.production` (runtime/container).
- Auth flow: `src/hooks.server.ts`, `src/lib/server/auth/*`, `src/routes/login`, `src/routes/logout`, `src/routes/dashboard`.
- Dashboard template flow: `src/routes/dashboard/+layout.svelte` mounts `dashboard-shell` so navigation across `/dashboard/*` keeps layout state.
- Public register flow: `src/routes/register/+page.server.ts`, `src/routes/register/+page.svelte`.
- Users CRUD UI: `src/routes/dashboard/users/+page.svelte` (calls `/api/users*`).
- Container config: `Dockerfile`, `docker-compose.yml`, `.dockerignore`.

Keep feature code close to its route when possible; move only reused utilities into `src/lib/`.

## Agent Workflow
- New session bootstrap (mandatory):
  - Read `AGENTS.md` first.
  - Then read `endpoint.md` for current route/API surface.
  - Then read `api-contract.md` for response/error contract.
  - Only after that, start implementation or refactor.
- For UI work, read `shadcn-component.md` first to choose the right component and docs link.
- For dashboard/sidebar navigation work, read `sidebar.md` first before editing sidebar behavior.
- For backend or integration work, read `endpoint.md` first to map the current route and API surface.
- For API implementation, read `api-contract.md` and follow `ok/data/error` response format.
- For refactor/new backend logic, follow **API-first pattern**: implement in `src/routes/api/**/+server.ts` and call from UI via `fetch`.
- Prefer generating UI via CLI instead of hand-building primitives:
  - `pnpm dlx shadcn-svelte@latest add <component> -y`
- Place generated primitives in `src/lib/components/ui/` and compose feature-specific wrappers in route or feature folders.

## API-First Direction
- Current project is moving from SvelteKit server actions to API-first architecture.
- Target backend pattern:
  - Endpoint handlers in `src/routes/api/**/+server.ts`
  - Business logic in `src/lib/server/services/**`
  - API authz helpers in `src/lib/server/api/guards.ts`
  - Shared response shape: `ok/data/error`
- Existing page actions already use service layer for DB access; continue this pattern during migration.
- During migration, update `endpoint.md` whenever route/API contracts change.
- During migration, keep `api-contract.md` and `endpoint.md` synchronized.

## API Auth Endpoints (Current)
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- All API auth handlers must use envelope from `api-contract.md` via `src/lib/server/api/response.ts`.
- `POST /api/auth/login` and `POST /api/auth/register` accept both JSON and form payloads.

## API User Endpoints (Current)
- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`
- All user API endpoints are admin-only and use envelope from `api-contract.md`.
- `GET /api/users` uses Redis cache (TTL controlled by `CACHE_USERS_LIST_TTL`).

## AI Users API Flow
- Source files:
  - `src/routes/dashboard/users/+page.svelte`
  - `src/routes/api/users/+server.ts`
  - `src/routes/api/users/[id]/+server.ts`
  - `src/lib/server/services/user.service.ts`
- Flow steps:
  - Page load calls `GET /api/users` with `page/pageSize/q` (served from Redis cache when available).
  - Create action calls `POST /api/users`.
  - Row update calls `PATCH /api/users/:id`.
  - Delete action calls `DELETE /api/users/:id`.
  - Create/update/delete actions invalidate users list cache.
  - All operations expect `ok/data/error` and show server error message on failure.

## AI Login Flow
- Goal: authenticate user from MySQL `users` table and create signed session cookie.
- Source files:
  - `src/routes/login/+page.svelte`
  - `src/routes/api/auth/login/+server.ts`
  - `src/lib/server/auth/password.ts`
  - `src/lib/server/auth/session.ts`
  - `src/hooks.server.ts`
- Flow steps:
  - Read `email` and `password` from login form.
  - Submit to `POST /api/auth/login`.
  - API verifies credentials and sets cookie `session` with signed token.
  - UI redirects to `/dashboard` on success.
  - On each request, `hooks.server.ts` validates cookie token, resolves user, and stores it in `event.locals.user`.
  - If route starts with `/dashboard` and no user, redirect to `/login`.
  - If route starts with `/dashboard/users` and role is not `admin`, redirect to `/dashboard`.
- Default seeded admin for local testing:
  - email: `admin@dashboard.local`
  - password: `Admin123!`

## AI Register Flow
- Route: `/register` (public, only for unauthenticated users).
- Source files:
  - `src/routes/register/+page.svelte`
  - `src/routes/api/auth/register/+server.ts`
- Steps:
  - Validate `name`, `email`, `password`.
  - UI posts payload to `POST /api/auth/register`.
  - API inserts new user to `users` table with default role `viewer`.
  - On success, UI redirects to `/login?registered=1`.

## Build, Test, and Development Commands
Use `pnpm` (lockfile is `pnpm-lock.yaml`).

- `pnpm install`: install dependencies.
- `pnpm dev`: start local dev server.
- `pnpm dev -- --open`: start and open browser.
- `pnpm build`: create production build.
- `pnpm preview`: preview the production build locally.
- `pnpm check`: run SvelteKit sync and TypeScript/Svelte diagnostics.
- `pnpm check:watch`: continuous diagnostics during development.
- `pnpm db:generate`: generate SQL migration files from Drizzle schema.
- `pnpm db:migrate`: apply generated migrations to configured MySQL database.
- `pnpm db:studio`: open Drizzle Studio for schema/data inspection.
- `pnpm db:seed:local`: create or enforce initial admin user from `.env.local`.
- `pnpm db:seed:prod`: create or enforce initial admin user from `.env.production`.
- `pnpm dlx shadcn-svelte@latest add <component> -y`: add shadcn component(s), for example `button`.
- `curl http://localhost:5173/api/health/db`: verify app-to-MySQL connection in dev.
- CRUD users tersedia di `/dashboard/users` setelah login.
- `AUTH_SECRET` is required for session signing; set unique values in local and production env files.
- `docker compose up --build`: build and run the app in Docker at `http://localhost:4173`.
- `docker compose down`: stop and remove the local container stack.

## Coding Style & Naming Conventions
- Language: TypeScript + Svelte single-file components.
- Indentation: tabs (match existing files).
- Styling stack: Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn-svelte tokens in `src/app.css`.
- Route files: use SvelteKit naming (`+page.svelte`, `+layout.svelte`, `+page.ts`, etc.).
- Shared modules: descriptive, lowercase file names in `src/lib/`.
- Prefer small, focused components and explicit prop types.
- Import shadcn primitives via `$lib/components/ui/...` and merge classes with `cn()` from `$lib/utils`.

Run `pnpm check` before opening a PR.

## Docker & Runtime Notes
- Compose service and container name: `dashboard-svelte`.
- Default container port: `4173` (mapped to host `4173`).
- Redis service is included in compose (`dashboard-svelte-redis`, port `6379`).
- MySQL is external; no MySQL service is defined in compose.
- Runtime DB environment is loaded from `.env.production` in compose.
- Runtime Redis environment is loaded from `.env.production` (`REDIS_URL`, `CACHE_USERS_LIST_TTL`).
- Route `/dashboard/users` is admin-only (guarded in `src/hooks.server.ts` and server actions).
- Image builds with `pnpm build` and runs with `pnpm preview --host 0.0.0.0 --port 4173`.
- Keep `.dockerignore` updated when adding large generated folders.

## Testing Guidelines
There is currently no dedicated unit test framework configured. Until one is added:

- Treat `pnpm check` and `pnpm build` as required quality gates.
- For UI changes, verify affected routes manually in `pnpm dev`.
- If adding tests, place them near source files (for example `Component.test.ts`) and document the command in `package.json`.

## Commit & Pull Request Guidelines
Local git history is not available in this workspace, so follow a conventional format:

- Commit message style: `type(scope): short summary` (example: `feat(routes): add KPI summary card`).
- Keep commits focused and atomic.
- PRs should include: purpose, key changes, verification steps, and screenshots for UI updates.
- Link related issues/tasks and note any follow-up work.
