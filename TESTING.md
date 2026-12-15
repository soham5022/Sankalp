# Testing Strategy & Verification — Sankalp

## 1. Automated Verification Commands

| Suite | Command | Scope |
| --- | --- | --- |
| Static Type Checking | `npm run typecheck` | Verifies `tsconfig.app.json` and `tsconfig.node.json` via `tsc -b` |
| Linting | `npm run lint` | Runs Oxlint (`oxlint .`) with `.oxlintrc.json` rules |
| Unit & Component Tests | `npm test` | Runs Vitest (`vitest run`) in `jsdom` with Testing Library |
| Browser Smoke / E2E Tests | `npm run test:e2e` | Runs Playwright Chromium tests in `e2e/` against live Vite server |
| Production Build Check | `npm run build` | Verifies TypeScript build + Vite asset bundling into `dist/` |
| Migration Hygiene Check | `npm run db:validate` | Validates RLS enforcement and secret hygiene in `supabase/migrations/` |

## 2. Phase 0 Test Coverage

- **Environment parsing (`src/config/env.test.ts`):** Verifies valid public Supabase URL/key configuration, rejection of placeholder strings, and safe handling when variables are omitted.
- **Supabase client factory (`src/lib/supabase.test.ts`):** Verifies guarded null return when unconfigured and valid `@supabase/supabase-js` client initialization when configured.
- **Application routing (`src/App.test.tsx`):** Verifies `/`, `/roadmap`, `/status` (`Asia/Kolkata` timezone), and `*` (404 fallback) rendering via `MemoryRouter` and `MotionConfig`.
- **Browser E2E smoke (`e2e/smoke.spec.ts`):** Launches headless Chromium (`127.0.0.1:4173`), verifies document title, primary navigation across `/`, `/roadmap`, `/status`, 404 route fallback, initialized Supabase client status, and zero console errors.

## 3. Local Database Testing Workflow

- Local database tests belong in `supabase/tests/` and are executed via `npx supabase test db` once local Docker Desktop is installed and `npx supabase start` is running.
- On hosts without Docker Desktop, `npm run db:validate` validates static RLS and secret hygiene, while remote read checks (`npx supabase migration list --remote`, `npm run db:types`) verify linked project alignment without mutating remote state.
