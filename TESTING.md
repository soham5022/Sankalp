# Testing Strategy & Verification — Sankalp

## 1. Automated Verification Commands

| Suite | Command | Scope |
| --- | --- | --- |
| Static Type Checking | `npm run typecheck` | Verifies `tsconfig.app.json` and `tsconfig.node.json` via `tsc -b` |
| Linting | `npm run lint` | Runs Oxlint (`oxlint .`) across all source files |
| Unit & Component Tests | `npm test` | Runs Vitest (`vitest run`) in `jsdom` with Testing Library |
| Browser E2E & Visual QA | `npm run test:e2e` | Runs Playwright Chromium tests in `e2e/` and updates `qa/screenshots/` |
| Production Build Check | `npm run build` | Verifies TypeScript build + Vite chunked production bundle in `dist/` |
| Migration Hygiene Check | `npm run db:validate` | Validates RLS enforcement and secret hygiene in `supabase/migrations/` |

## 2. Phase 1 Test Coverage

- **Environment & Supabase Client (`src/config/env.test.ts`, `src/lib/supabase.test.ts`):** Verifies public env validation, placeholder rejection, and guarded Supabase initialization.
- **Timezone Helpers (`src/utils/time.test.ts`):** Verifies `Asia/Kolkata` morning/afternoon/evening greetings across UTC offsets and duration formatting.
- **Application Routes & UI (`src/App.test.tsx`):** Verifies landing sections on `/`, dashboard and Empty State toggling on `/app`, dynamic custom subject creation on `/app/learning`, full 10-part `TopicDetailsPage`, auth form validation, onboarding steps, `/status`, and 404 handling.
- **Playwright E2E & Visual QA (`e2e/smoke.spec.ts`):**
  - Verifies `/`, `/login`, `/signup`, `/forgot-password`, `/onboarding`, `/app`, and all 15 supporting `/app/*`, `/status`, `/privacy`, `/terms` routes.
  - Tests sidebar collapse/expand, focus timer dialog, Add Subject modal, Empty State toggle, form validation errors, keyboard `Tab`, image decoding (`naturalWidth > 0`), and `0` console errors.
  - Asserts zero horizontal overflow across `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` viewports.
  - Captures visual QA screenshots in `qa/screenshots/`:
    - `qa/screenshots/landing-full.png`
    - `qa/screenshots/dashboard-desktop.png`
    - `qa/screenshots/dashboard-mobile.png`
    - `qa/screenshots/login.png`
    - `qa/screenshots/signup.png`
    - `qa/screenshots/my-learning.png`
    - `qa/screenshots/topic-details.png`
