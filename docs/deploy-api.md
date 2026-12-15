# Deploying the API on Render

The API is `apps/api` (FastAPI). `render.yaml` at the repository root describes the service, and
`apps/api/Dockerfile` builds it from the repository root.

## What the API does
| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Liveness check (no sign-in). |
| `GET /v1/content/version` | Curriculum version (hash of the JSON files) so the app knows when content changed. |
| `GET /v1/profiles`, `GET /v1/profiles/{id}` | The signed-in parent's children. |
| `POST /v1/profiles/{id}/progress` | Idempotent sync of finished days and topics. Returns days done, stars and the streak. |
| `GET /v1/profiles/{id}/progress`, `GET /v1/profiles/{id}/streak` | Read progress; the streak is recalculated by the server in the parent's time zone. |
| `GET /v1/explorers`, `PUT/DELETE /v1/profiles/{id}/explorer` | Explorers board (nicknames and counts only; samples are marked `sample: true`) and the parent's opt-in. |
| `PUT/DELETE /v1/push-tokens` | Register or remove the parent's device token. |
| `DELETE /v1/account` | Deletes the parent and everything under them; keeps one audit row with no personal data. |

Every `/v1` route except content version needs `Authorization: Bearer <Supabase access token>`.
The API asks Supabase Auth who the token belongs to (cached for 60 s). It connects to the database
with the server's `DATABASE_URL`, which bypasses row-level security, so each query checks that the
child belongs to the signed-in parent (`owned_profile`). A profile that is not yours returns 404.

## Steps you do (human)
1. Create a Render account and connect the GitHub repository.
2. New > Blueprint > pick the repo. Render reads `render.yaml`.
3. Fill the secrets it asks for:
   - `SUPABASE_URL`: the project URL.
   - `SUPABASE_PUBLISHABLE_KEY`: the publishable key (used only to ask Auth who a token belongs to).
   - `SUPABASE_SECRET_KEY`: the secret key. **Server only.** Rotate it first if it was pasted in chat.
   - `DATABASE_URL`: the session pooler URL, with the password percent-encoded (`@` becomes `%40`).
4. Deploy. When `https://<name>.onrender.com/health` returns `{"status":"ok"}`, put that address in
   `EXPO_PUBLIC_API_BASE_URL` (EAS `preview` and `production` environments) and rebuild the app.
5. The free plan sleeps after about 15 minutes without traffic, so the first request after a nap
   takes about a minute. The app queues progress and retries, so this does not lose anything. Move
   to a paid instance before launch if that delay is not acceptable.

## Local run
```
cd apps/api
.venv/Scripts/python -m uvicorn app.main:app --reload
.venv/Scripts/python -m pytest          # unit + live integration (throwaway user, always deleted)
.venv/Scripts/python -m ruff check . && .venv/Scripts/python -m ruff format --check .
```

## Not verified
The Dockerfile has not been built (Docker is not installed on the development PC) and nothing has been
deployed to Render yet. The code and tests run locally against the live Supabase project.
