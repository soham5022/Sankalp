# AGENTS.md — Sankalp Engineering & AI Agent Guardrails

**Project:** Sankalp — *Learn. Build. Evolve.*  
**Primary Timezone:** `Asia/Kolkata`  
**Owner Contact:** `sohammagar2308@gmail.com`

## 1. Repository Purpose & Phase Discipline

- Work strictly within the active roadmap phase recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md) and [MASTER_ROADMAP.md](./PROJECT_ROADMAP.md).
- Do not implement later phases prematurely or invent unapproved scope.
- Never hardcode curriculum limitations: the initial 140-concept engineering curriculum is a seed dataset; the schema and UI must support unlimited courses, subjects, modules, topics, and academic disciplines.

## 2. Tech Stack & Commands

| Check / Workflow | Command | Notes |
| --- | --- | --- |
| Dev server | `npm run dev` | Vite dev server |
| Type check | `npm run typecheck` | Runs `tsc -b` across app and node configs |
| Linter | `npm run lint` | Runs `oxlint .` with `.oxlintrc.json` |
| Unit tests | `npm test` | Runs Vitest (`jsdom` + Testing Library) |
| Browser E2E smoke tests | `npm run test:e2e` | Runs Playwright Chromium tests in `e2e/` |
| Production build | `npm run build` | Type check + Vite production bundle in `dist/` |
| Migration hygiene check | `npm run db:validate` | Validates RLS and token hygiene in `supabase/migrations/` |
| Generate Supabase types | `npm run db:types` | Writes UTF-8 types from linked project to `src/types/database.types.ts` |

## 3. Git & Branching Rules

- `main` is the stable integration branch; feature/phase work should branch cleanly (e.g., `development` or `feat/phase-*`) and merge after verification.
- Never force-push (`git push --force`) or rewrite shared history.
- Never modify unrelated repositories or change GitHub repository visibility without explicit owner approval.
- Never commit `.env.local`, `.env`, service role keys, access tokens, or private user data.

## 4. Security & Supabase Rules

- Frontend code may use **only** `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Never place `service_role` keys or admin secrets in client code, Vite env vars (`VITE_*`), or SQL migrations.
- Enable Row Level Security (`ENABLE ROW LEVEL SECURITY`) on every user-owned table in the same SQL migration that creates it.
- Administrative permissions must be enforced server-side (PostgreSQL roles/claims/RLS/Edge Functions), never via frontend email checks.
- Admin analytics and reporting must exclude private user notes and personal learning content by default.
- Inspect the remote schema before writing or applying migrations; never reset or drop the remote database.

## 5. Verification Before Completion

Before claiming any task or phase complete:
1. Run `npm run typecheck`
2. Run `npm run lint`
3. Run `npm test`
4. Run `npm run build`
5. Run `npm run db:validate`
6. Run `npm run test:e2e`
7. Update `PROJECT_STATUS.md` and `CHANGELOG.md` with observed results only.
