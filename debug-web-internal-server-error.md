[OPEN] Debug Session: web-internal-server-error

## Symptom
- localhost:3000 shows "Internal Server Error"

## Expected
- Web app loads successfully (home and core flows render without server error)

## Environment
- OS: Windows
- Project: CivicWatch (Next.js web, NestJS API)

## Hypotheses
- H1: Next.js server-side render is failing because the API (127.0.0.1:4000) is not running / not reachable, and a server component fetch throws.
- H2: A runtime exception in a client component (React 19 + Next 16) is causing the request to error (e.g., unsupported React `use()` usage in client components).
- H3: Environment variables/config (NEXT_PUBLIC_API_BASE_URL or similar) is misconfigured and produces invalid fetch URLs at runtime.
- H4: A dependency/runtime mismatch (Node/React/Next) triggers a server runtime error during route rendering.
- H5: An unhandled exception in a specific route/page (e.g., /reports, /admin/queue) propagates and presents as a generic Internal Server Error.

## Evidence Log
- Evidence (Terminal / Next dev):
  - Error: `Module not found: Can't resolve 'lucide-react'`
  - Location: `apps/web/src/components/site-header.tsx`
  - Import trace: `site-header.tsx` -> `app/layout.tsx`
  - After restarting the Next dev server, the module-not-found spam stopped and routes returned 200.

## Actions / Fixes
- Stopped the existing Next dev process and restarted `npm run dev -w apps/web`.
- Verified HTTP 200 for `/`, `/reports`, `/report`, `/login`, `/admin`, `/admin/queue`.
- Replaced react-leaflet `MapContainer` usage with imperative Leaflet initialization in:
  - `apps/web/src/components/report/location-picker.client.tsx`
  - `apps/web/src/components/map/reports-map.client.tsx`
- Started API dev server (`npm run start:dev -w apps/api`) and verified:
  - `GET http://127.0.0.1:4000/api/public/categories` returns JSON.

## Verification
- `http://localhost:3000/report`: no "Map container is already initialized" runtime error on fresh load.
- `http://localhost:3000/reports`: page loads without Leaflet container init error.
- Remaining: hydration mismatch warning referencing `data-trae-ref` (non-blocking; likely tooling injection).
