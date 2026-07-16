[OPEN] Debug Session: admin-login-stuck

## Symptom
- Visiting `/admin` shows "Go to login" even after logging in.

## Expected
- After successful login, `/admin` shows admin dashboard (queue, moderation, etc.).

## Environment
- OS: Windows
- Web: Next.js (localhost:3000)
- API: NestJS (127.0.0.1:4000 / localhost:4000)

## Hypotheses
- H1: Login request succeeds but auth cookie is set on a different host (127.0.0.1 vs localhost), so subsequent requests from the web origin do not include it.
- H2: API CORS/credentials settings prevent the browser from storing/sending cookies (missing Access-Control-Allow-Credentials or mismatched origin).
- H3: Frontend auth state check uses a cached/failed endpoint result (e.g., `/api/admin/me`) and never revalidates after login.
- H4: Login request fails silently (non-2xx) and UI still navigates, so user thinks they logged in but server did not issue a session cookie.

## Evidence Log
- Repro:
  - Logged in via `/login` (default seeded admin credentials) and navigated to `/admin`.
  - `/admin` still rendered "Go to login".
- Network:
  - Web requested `POST http://127.0.0.1:4000/api/auth/login` then `GET http://127.0.0.1:4000/api/admin/dashboard`.
- Debug log (from existing apiFetch instrumentation):
  - `GET http://127.0.0.1:4000/api/admin/dashboard` returned `401 Unauthorized` repeatedly, implying auth cookie/token was not sent/accepted.

## Actions / Fixes
- Changed web default API base from `http://127.0.0.1:4000` to `http://localhost:4000` so admin auth cookie becomes same-site with `http://localhost:3000` (ports differ but site matches), avoiding SameSite=Lax cross-site blocking.

## Verification
- Verified:
  - After updating web env + restarting Next dev server, login flow calls:
    - `POST http://localhost:4000/api/auth/login`
    - `GET http://localhost:4000/api/admin/dashboard`
  - `/admin` renders the Admin dashboard successfully (shows "Open queue" and stats).
