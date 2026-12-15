# Changelog — Sankalp

All notable changes to this project will be documented in this file.

## [0.1.0] — 2026-12-15 (Phase 0: Automated Development Foundation)

### Added
- Cloned empty repository from `https://github.com/soham5022/Sankalp.git` and configured `.gitignore` for Node, Vite, `.env.local`, `.vercel`, Playwright artifacts, and Supabase local state.
- Initialized React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + Motion + Lucide React + React Router DOM v7 foundation.
- Configured sunrise theme palette tokens, reduced-motion accessibility (`MotionConfig reducedMotion="user"` and CSS media query), `SankalpMark`, `AppShell`, `SurfaceCard`, `StatusBadge`, and routes (`/`, `/status`, `/roadmap`, `*`).
- Configured typed public environment loader (`src/config/env.ts`), `.env.example`, `.env.local`, and `@supabase/supabase-js` client factory (`src/lib/supabase.ts`).
- Initialized Supabase CLI (`supabase/config.jsonc`), linked project `gfuzdujvzuqboimelmqe`, added `supabase/migrations/` and `supabase/tests/` directories, and added `scripts/generate-db-types.mjs` (`npm run db:types`) and `scripts/validate-migrations.mjs` (`npm run db:validate`).
- Generated `src/types/database.types.ts` from linked remote Supabase project `gfuzdujvzuqboimelmqe`.
- Configured Oxlint (`.oxlintrc.json`), Vitest + Testing Library (`vitest.config.ts`, `src/test/setup.ts`, unit tests), and Playwright Chromium smoke tests (`playwright.config.ts`, `e2e/smoke.spec.ts`).
- Configured Vercel Vite + SPA routing + security headers (`vercel.json`).
- Installed GitHub CLI (`2.106.1`) and Vercel CLI (`69.2.0`).
- Authored permanent documentation suite (`AGENTS.md`, `MASTER_ROADMAP.md`, `PROJECT_STATUS.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `DATABASE_SCHEMA.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `CHANGELOG.md`, `README.md`).
