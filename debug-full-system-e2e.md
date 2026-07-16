# Debug Session: full-system-e2e

Status: [OPEN]

## Goal
Run full project workflows (install/build/test/dev) end-to-end, collect failures with logs, debug systematically, apply minimal fixes, and verify.

## Environment
- OS: Windows
- Project root: C:\Users\AJ\Documents\trae_projects\CivicWatch

## Baseline Workflows To Validate
1. Dependency install
2. Build (web + api)
3. Automated tests (api + web if present)
4. Launch (api + web)
5. Smoke checks (health endpoints, core UI flows)

## Hypotheses
H1. API fails to boot consistently due to env/path resolution (API_PORT / DATABASE_URL / uploads path).
H2. Web build/runtime fails due to SSR-incompatible map components or dependency version mismatches.
H3. Auth cookie/session flow fails due to CORS origin mismatch (localhost vs 127.0.0.1) or cookie settings.
H4. Prisma schema/db initialization is incomplete or inconsistent across commands, causing runtime query errors.
H5. Tests are failing due to outdated scaffold tests or missing type packages in TS compilation.

## Evidence Log
### Commands + Results
- Pending

## Fix Log
- Pending

## Post-fix Verification
- Pending

