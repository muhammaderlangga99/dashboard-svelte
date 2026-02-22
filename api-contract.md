# API Contract (Baseline)

## Response Envelope
All new API-first endpoints must use:

```json
{
  "ok": true,
  "data": {},
  "error": null
}
```

Error shape:

```json
{
  "ok": false,
  "data": null,
  "error": {
    "code": "SOME_ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

## HTTP Status Mapping
- `200` success read/update/delete.
- `201` resource created.
- `400` validation failure or malformed request.
- `401` not authenticated.
- `403` authenticated but forbidden.
- `404` resource not found.
- `409` conflict (example: duplicate email).
- `422` semantic validation failure (optional if used consistently).
- `500` unexpected server error.

## Error Codes (Initial Set)
- `AUTH_INVALID_CREDENTIALS`
- `AUTH_UNAUTHENTICATED`
- `AUTH_FORBIDDEN`
- `AUTH_SESSION_INVALID`
- `USER_VALIDATION_FAILED`
- `USER_NOT_FOUND`
- `USER_EMAIL_CONFLICT`
- `INTERNAL_ERROR`

## Migration Rule
- During transition, legacy server-actions may still exist.
- New backend logic must be added under `src/routes/api/**/+server.ts`.
- Update `endpoint.md` whenever endpoint contracts are added/changed/removed.
