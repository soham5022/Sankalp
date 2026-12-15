# Sankalp — *Learn. Build. Evolve.*

Sankalp is a calm, sunrise-inspired personal learning operating system built for organizing college studies, technical skills, competitive exam preparation, projects, notes, and spaced revisions.

## Current Phase

- **Active Phase:** Phase 1 — Foundation & Cinematic UI (Preview Mode; live Supabase Auth & database persistence arrive in Phase 2)
- **Primary Timezone:** `Asia/Kolkata`

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, Lucide React, React Router DOM, Recharts
- **Backend & Data (Phase 2+):** Supabase (Auth, PostgreSQL, Storage) — `@supabase/supabase-js` wired with guarded public env loader
- **Verification:** Oxlint, TypeScript (`tsc -b`), Vitest + Testing Library, Playwright (Chromium)
- **Hosting:** Vercel (`vercel.json` configured for Vite + SPA routing)

## Key Routes (Phase 1)

- `/` — Cinematic storytelling landing page
- `/login`, `/signup`, `/forgot-password`, `/onboarding` — Sunrise auth & 4-step onboarding UI previews
- `/app` — Interactive learning dashboard preview (supports Sample Progress & Empty State toggle)
- `/app/learning`, `/app/roadmaps`, `/app/subjects/:subjectId`, `/app/subjects/:subjectId/modules/:moduleId`, `/app/topics/:topicId`
- `/app/planner`, `/app/tasks`, `/app/revision`, `/app/projects`, `/app/notes`, `/app/analytics`, `/app/settings`, `/app/profile`, `/app/help`
- `/status`, `/privacy`, `/terms`

## Quick Start

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Copy `.env.example` to `.env.local` and supply public Supabase client values:
   ```env
   VITE_SUPABASE_URL=https://gfuzdujvzuqboimelmqe.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
3. Start the local dev server:
   ```powershell
   npm run dev
   ```

## Verification Scripts

- `npm run typecheck` — Type check via `tsc -b`
- `npm run lint` — Lint via `oxlint .`
- `npm test` — Run Vitest unit & component tests
- `npm run test:e2e` — Run Playwright Chromium E2E & visual QA suite
- `npm run build` — Build production bundle into `dist/`
- `npm run db:validate` — Validate SQL migrations for RLS and token hygiene
- `npm run db:types` — Regenerate `src/types/database.types.ts` from linked Supabase project

## Documentation Index

- [AGENTS.md](./AGENTS.md) — Engineering and AI agent guardrails
- [MASTER_ROADMAP.md](./MASTER_ROADMAP.md) — Phases 0–8 execution plan
- [PROJECT_STATUS.md](./PROJECT_STATUS.md) — Current active phase and integration ledger
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Stack, directory layout, and boundaries
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Sunrise tokens, typography, and reduced-motion standards
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Supabase setup and migration workflow
- [SECURITY.md](./SECURITY.md) — Key isolation, RLS, and admin privacy controls
- [TESTING.md](./TESTING.md) — Unit, browser, and visual QA setup
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel configuration and preview workflow
- [CHANGELOG.md](./CHANGELOG.md) — Chronological record of verified changes
