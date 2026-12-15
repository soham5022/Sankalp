# Project Status — Sankalp

**Active Phase:** Phase 1 — Foundation & Cinematic UI (Implementation verified locally; Vercel interactive login & preview deployment remain pending owner authorization)  
**Last Updated:** 2026-12-15 (`Asia/Kolkata`)  
**Repository:** `https://github.com/soham5022/Sankalp.git`  
**Branches:** `main` (Phase 0 baseline), `development` (Phase 1 active implementation)  
**Supabase Project:** `Sankalp` (`gfuzdujvzuqboimelmqe`, `eu-west-1`, PostgreSQL `17.12`)  
**Vercel Scope / Project:** `soham5022s-projects` / `sankalp`

## 1. Environment & CLI Ledger

| Tool | Version | Status | Notes |
| --- | --- | --- | --- |
| Node.js | `v24.17.0` | Verified | Active runtime |
| npm | `12.0.2` | Verified | Package manager |
| Git | `2.47.1.windows.1` | Verified | Remote `origin` configured; `main` and `development` branches |
| GitHub CLI (`gh`) | `2.106.1` | Installed / Logged out | `git` pushes cleanly via Git Credential Manager; run `gh auth login` only if CLI PRs are desired |
| Supabase CLI | `3.6.0` | Verified & Linked | Linked to `gfuzdujvzuqboimelmqe`; remote schema & types verified; connection preserved |
| Vercel CLI | `69.2.0` | Installed / Logged out | Still logged out; awaiting interactive `vercel login` before linking and preview deploy |
| Docker Desktop | Not installed | Not available | Required only for local container stack (`supabase start`) |

## 2. Phase 1 Deliverables

- [x] **Design System & Sunrise Branding:** Updated tokens (`#F97316`, `#EA580C`, `#FFB347`, `#FFF8EF`, `#FAF5ED`, `#FFFCF8`, `#101C35`, `#0D9488`, `#16A34A`, `#EDE2D4`), `SankalpLogo` (full, compact, mark), SVG journey illustrations, favicon, `app-icon.svg`, `og-preview.svg`, and 3 generated sunrise mountain illustrations in `src/assets/`.
- [x] **Cinematic Landing Page (`/`):** All 13 sections implemented (Sticky Navbar without pricing, Hero with framed live-matching dashboard preview, Product Intro for all learner types, 5-step Learning Journey, Interactive Dashboard Preview with Empty State switcher, 7 alternating Feature previews, 7 Starter + Custom Learning Paths, 3-step How It Works, Focus Timer & Consistency, Motivational sunrise quote banner, 6-item FAQ accordion, Final CTA, and Footer with clear Privacy/Terms placeholders).
- [x] **Dashboard & Supporting Application Screens (`/app/*`):** Collapsible desktop sidebar + mobile drawer, `Asia/Kolkata` greeting & date header, global search dropdown, notifications popover, compact Sunrise Hero card, 5 key metrics, dynamic Subject Cards + `Add Subject` modal, Today's Study Plan, Upcoming Revision, Recharts weekly activity chart, Projects, Empty State mode toggle, and all 14 supporting screens including full 10-part `TopicDetailsPage`.
- [x] **Auth & Onboarding UI (`/login`, `/signup`, `/forgot-password`, `/onboarding`):** Sunrise split-screen auth forms with validation (no password persistence), clearly marked Phase 2 Supabase Auth placeholders, and 4-step Onboarding flow.
- [x] **Reusable UI Library & Isolation:** `Button`, `Input`, `Select`, `Dialog`, `Card`, `Badge`, `ProgressBar`, `ProgressRing`, `StatCard`, `Tabs`, `Breadcrumbs`, `Tooltip`, `EmptyState`, `Skeleton`, `ToastProvider`, `PageHeader`, `SearchInput`, `ErrorBoundary`, `SubjectCard`, `WeeklyStudyChart`, and isolated `PreviewWorkspaceContext`.
- [x] **QA & Verification:** Typecheck, Oxlint, Vitest unit tests, production Vite build, `db:validate`, Playwright E2E + responsive checks (`360px`–`1920px`), and visual QA screenshots in `qa/screenshots/`.
- [ ] **Vercel Preview Deployment:** Blocked pending owner `vercel login`.

## 3. Next Milestone

Once owner signs into Vercel (`vercel login`), link `soham5022s-projects` / `sankalp` and deploy a Preview build. Then await explicit owner sign-off before starting **Phase 2: Authentication and Database**.
