# API-First Refactor Plan (SvelteKit + MySQL)

## Scope & Impact
- Estimated change size: **medium-large**.
- Files impacted: ~20-30 files (routes, hooks, server modules, docs).
- Behavioral impact: **auth and CRUD flow changes from Server Actions to JSON API calls**.
- DB schema impact: minimal (reuse existing `users` table).

## Flow Change Summary
- Current flow:
  - UI form -> `+page.server.ts` actions -> DB -> redirect/render.
- Target flow:
  - UI form/fetch -> `+server.ts` API endpoint -> service layer -> DB -> JSON response.
  - UI handles success/error/redirect state explicitly.
- Session strategy remains cookie-based (no JWT migration in this phase).

## Step 1 - Baseline Freeze
- Snapshot current endpoint surface from `endpoint.md`.
- Define API response contract (`{ ok, data, error }`) and error codes.
- Mark deprecated server-action routes to be replaced.

Status: Completed (2026-02-22)
Deliverables:
- `endpoint.md` updated with:
  - current endpoint surface
  - deprecated-candidate server-action routes
  - target API replacement mapping
- `api-contract.md` created with:
  - response envelope standard (`ok/data/error`)
  - HTTP status mapping
  - initial error code set

## Step 2 - Service Layer Extraction
- Create reusable domain services:
  - `src/lib/server/services/auth.service.ts`
  - `src/lib/server/services/user.service.ts`
- Move all DB queries from page actions to services.

Status: Completed (2026-02-22)
Deliverables:
- Added `src/lib/server/services/auth.service.ts`:
  - `authenticateUser(...)`
  - `registerViewer(...)`
  - `getAuthUserById(...)`
- Added `src/lib/server/services/user.service.ts`:
  - `listUsers(...)`
  - `createUser(...)`
  - `updateUser(...)`
  - `deleteUser(...)`
- Refactored DB access in:
  - `src/routes/login/+page.server.ts`
  - `src/routes/register/+page.server.ts`
  - `src/routes/dashboard/users/+page.server.ts`
  - `src/hooks.server.ts`
- Validation and UI behavior remain unchanged; only data-access location moved to services.

## Step 3 - Auth API Endpoints
- Add API endpoints:
  - `POST /api/auth/login`
  - `POST /api/auth/register`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
- Keep existing session cookie signing/verification in auth module.

Status: Completed (2026-02-22)
Deliverables:
- Added API response helpers:
  - `src/lib/server/api/response.ts`
- Added auth API endpoints:
  - `src/routes/api/auth/login/+server.ts`
  - `src/routes/api/auth/register/+server.ts`
  - `src/routes/api/auth/logout/+server.ts`
  - `src/routes/api/auth/me/+server.ts`
- Endpoints use `ok/data/error` envelope and keep cookie-session auth strategy.
- Updated `endpoint.md` and `AGENTS.md` with current auth API surface.

## Step 4 - User CRUD API Endpoints (Admin)
- Add API endpoints:
  - `GET /api/users` (search + pagination)
  - `POST /api/users`
  - `PATCH /api/users/:id`
  - `DELETE /api/users/:id`
- Enforce admin role checks at endpoint level.

Status: Completed (2026-02-22)
Deliverables:
- Added admin-only user API endpoints:
  - `src/routes/api/users/+server.ts` (`GET`, `POST`)
  - `src/routes/api/users/[id]/+server.ts` (`PATCH`, `DELETE`)
- Added payload parser utility:
  - `src/lib/server/api/body.ts` (supports JSON + form payload)
- Updated auth APIs to support JSON and form payload:
  - `src/routes/api/auth/login/+server.ts`
  - `src/routes/api/auth/register/+server.ts`
- Updated `endpoint.md` and `AGENTS.md` with current auth/user API surface.

## Step 5 - Frontend Refactor to API Calls
- Update `/login`, `/register`, `/dashboard/users` pages:
  - replace server actions with `fetch` to API endpoints.
  - normalize client-side success/error handling.
- Preserve same UX and route access guard.

Status: Completed (2026-02-22)
Deliverables:
- Refactored `/login` UI to call `POST /api/auth/login` via `fetch`.
- Refactored `/register` UI to call `POST /api/auth/register` via `fetch`.
- Refactored `/dashboard/users` UI to call:
  - `GET /api/users`
  - `POST /api/users`
  - `PATCH /api/users/:id`
  - `DELETE /api/users/:id`
- Removed server-actions backend for users page by deleting:
  - `src/routes/dashboard/users/+page.server.ts`
- Preserved route guard behavior through existing `hooks.server.ts`.

## Step 6 - Hooks & Authorization Alignment
- Keep route guard in `hooks.server.ts`.
- Add optional `/api/*` guard helper for uniform auth checks.
- Ensure consistent unauthorized response (`401/403`) for API.

Status: Completed (2026-02-22)
Deliverables:
- Added API guard helper:
  - `src/lib/server/api/guards.ts`
  - `requireAuth(...)`
  - `requireAdmin(...)`
- Refactored API endpoints to use shared guards:
  - `src/routes/api/auth/me/+server.ts`
  - `src/routes/api/users/+server.ts`
  - `src/routes/api/users/[id]/+server.ts`
- Result: API unauthorized/forbidden responses now consistently use `401 AUTH_UNAUTHENTICATED` and `403 AUTH_FORBIDDEN`.

## Step 7 - Endpoint & Docs Rewrite
- Replace legacy action entries in `endpoint.md` with API-first endpoints.
- Update `AGENTS.md`:
  - set API-first as required pattern for new backend work.
  - document login/register/users API flow for AI agents.

Status: Completed (2026-02-22)
Deliverables:
- Rewrote `endpoint.md` to API-first listing:
  - public/protected pages
  - current API endpoints (`/api/auth/*`, `/api/users*`, `/api/health/db`)
  - legacy compatibility endpoint (`POST /logout`) clearly marked.
- Updated `AGENTS.md` with API-first operational guidance:
  - API contract usage (`ok/data/error`)
  - explicit auth API flow
  - explicit users API flow.

## Step 8 - Verification & Rollout
- Verify:
  - `pnpm check`
  - `pnpm build`
  - smoke test: register -> login -> me -> users CRUD -> logout.
- Remove dead code from old server-action routes after parity is confirmed.
