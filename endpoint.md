# Endpoint List

## Current Public Pages
- `GET /`
  - Landing page.
- `GET /login`
  - Login page.
- `GET /register`
  - Registration page.

## Current Protected Pages
- `GET /dashboard`
  - Authenticated dashboard page.
- `GET /dashboard/users`
  - Admin-only user management page (list/search/pagination).

## Current API Endpoints
- `GET /api/health/db`
  - Database connectivity health check.
- `POST /api/auth/login`
  - API login; sets `session` cookie and returns user in JSON envelope.
- `POST /api/auth/register`
  - API register; creates viewer user and returns JSON envelope.
- `POST /api/auth/logout`
  - API logout; clears `session` cookie and returns JSON envelope.
- `GET /api/auth/me`
  - API current-session user (`401` when unauthenticated).
- `GET /api/users`
  - Admin-only users list (supports `page`, `pageSize`, `q` query params; cached in Redis with TTL).
- `POST /api/users`
  - Admin-only create user.
- `PATCH /api/users/:id`
  - Admin-only update user.
- `DELETE /api/users/:id`
  - Admin-only delete user.

## Legacy Compatibility Endpoints
- `POST /logout`
  - Legacy endpoint for non-API form logout; prefer `POST /api/auth/logout`.
