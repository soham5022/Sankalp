# Sankalp — *Learn. Build. Evolve.*

Sankalp is a motivational, distraction-free engineering and academic learning workspace built around a warm sunrise visual identity, structured learning roadmaps, progress tracking, study planning (`Asia/Kolkata`), personal project logs, and privacy-preserving analytics.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, Lucide React, React Router DOM
- **Backend & Data:** Supabase (Auth, PostgreSQL, Storage)
- **Verification:** Oxlint, TypeScript (`tsc -b`), Vitest + Testing Library, Playwright (Chromium)
- **Hosting:** Vercel (`vercel.json` configured for Vite + SPA routing)

## Quick Start

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Copy `.env.example` to `.env.local` and populate public Supabase client values:
   ```env
   VITE_SUPABASE_URL=https://gfuzdujvzuqboimelmqe.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
3. Start the local dev server:
   ```powershell
   npm run dev
   ```

## Verification Scripts

- `npm run typecheck` — Run TypeScript project reference checks (`tsc -b`)
- `npm run lint` — Run Oxlint across the repository
- `npm test` — Run Vitest unit & component tests
- `npm run test:e2e` — Run Playwright Chromium smoke tests
- `npm run build` — Run typecheck and build production bundle into `dist/`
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
- [TESTING.md](./TESTING.md) — Unit, browser, and database testing setup
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel configuration and preview workflow
- [CHANGELOG.md](./CHANGELOG.md) — Chronological record of verified changes
