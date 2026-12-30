# Project Status — Sankalp

**Active Phase:** Phase 5 portfolio slice · local study cards

**Verified baseline:** Phase 4.1 Complete — Verified 140-Concept Master Curriculum Seeded (All 7 starter roadmaps × 20 verbatim PDF concepts = 140 concepts seeded on `gfuzdujvzuqboimelmqe`; 6/6 migrations synced; RLS & tests verified; Phase 2 external owner actions remain pending; ready for Phase 5)
**Last Updated:** 2026-12-30 (`Asia/Kolkata`)
**Repository:** `https://github.com/soham5022/Sankalp.git`  
**Branches:** `main` (synchronized at `9988e01` through Phase 4), `development` (Phases 1–4.1 active implementation)  
**Supabase Project:** `Sankalp` (`gfuzdujvzuqboimelmqe`, `eu-west-1`, PostgreSQL `17.12`)  
**Vercel Scope / Project:** `soham5022s-projects` / `sankalp`

## Portfolio branch · 30 December 2026

Open `/demo/revision` or `/demo/notes` and choose **New study card**. Make a practice card, reveal the answer, grade recall, reload, then look it up in Notes. Cards can also hold notes, web bookmarks, exam dates and assignment deadlines. The signed-in routes use a separate per-user browser key. Use sample data on a personal browser. Storage is local, unencrypted and visible to people with browser access. No live database was connected or changed. This is a working portfolio slice. Remote study-card sync, the rest of the roadmap and deployment remain open.

Verified locally with Node 24. Typecheck, lint, 63 unit tests, build and validation of the six existing migrations passed. Chromium passed both the full-site walkthrough and the new persistence and review scenario after extending the long walkthrough timeout. No hosted authentication, RLS or production checks were rerun. The records below describe earlier phases.

## 1. Environment & CLI Ledger

| Tool | Version | Status | Notes |
| --- | --- | --- | --- |
| Node.js | `v24.17.0` | Verified | Active runtime |
| npm | `12.0.2` | Verified | Package manager |
| Git | `2.47.1.windows.1` | Verified | Remote `origin` configured; `main` and `development` branches |
| GitHub CLI (`gh`) | `2.106.1` | Installed / Logged out | `git` pushes cleanly via Git Credential Manager; run `gh auth login` only if CLI PRs are desired |
| Supabase CLI | `3.6.0` | Verified & Linked | Linked to `gfuzdujvzuqboimelmqe`; 6 migrations applied (`20261215123000`–`20261225120000`) and types synced |
| Vercel CLI | `69.2.0` | Installed / Logged out | Still logged out; awaiting interactive `vercel login` before linking and preview deploy |
| Docker Desktop | Not installed | Not available | Required only for local container stack (`supabase start`) |

## 2. Phase 1–3 Deliverables

- [x] **Design System, Landing & Public Demo (`/`, `/demo/*`):** Sunrise tokens, `SankalpLogo`, 13-section landing showcase, isolated `PreviewWorkspaceContext` demo dashboard and 15 supporting demo pages, plus responsive 360px–1920px QA (`8` screenshots in `qa/screenshots/`).
- [x] **Supabase Auth & Route Guards:** Real Supabase Auth (`AuthContext`) supporting email signup, email confirmation/resend, password sign-in, password reset (`/forgot-password`, `/reset-password`), `/auth/callback`, `/unauthorized`, `/status`, and `ProtectedRoute` / `GuestOnlyRoute` / `AdminRoute` with `isSafeInternalRedirect`.
- [x] **Phase 2 & 3 PostgreSQL Schema, RLS & Storage:** Applied `20261215123000`, `20261215124500`, `20261215125000`, and `20261221140000_phase3_learning_management.sql` on remote `gfuzdujvzuqboimelmqe`. Added `roadmap_templates`, `roadmap_template_modules`, `roadmap_template_topics`, `roadmap_template_activities`, `learning_paths`, `subjects`, `modules`, `topics`, `topic_activities`, `user_roadmap_enrollments`, `topic_progress`, `enroll_in_roadmap`, and `import_syllabus_into_subject` with composite ownership FKs, RLS policies, and duplicate enrollment prevention (`23505`).
- [x] **Dynamic Learning Hierarchy, Academic Mode & Syllabus Import (`/app/learning`, `/app/roadmaps`, `/app/subjects/:subjectId`, `/app/subjects/:subjectId/modules/:moduleId`):** Full CRUD, display reordering, archiving, search/filtering, customizable Academic Mode (`degree_course`, `branch`, `semester`, `subject_code`), structured text/CSV syllabus parser with live preview & confirmation (`src/lib/syllabusImport.ts`), and 7 reusable starter roadmap template headers (`dsa`, `system-design`, `sql`, `apis`, `microservices`, `computer-networks`, `linux`).
- [x] **Topic Details & Live Dashboard (`/app/topics/:topicId`, `/app`):** 4-state status persistence (`Not Started`, `Learning`, `Learned`, `Mastered`), difficulty/priority/duration/prerequisites, curriculum vs suggested vs personal activities, prev/next topic pagination, and real dashboard completion metrics (`Total`, `Completed`, `Remaining`, `Subject-wise progress`, `Continue Learning`, `Add Subject`, honest empty states).
- [x] **QA & Security Verification:** `typecheck` (0 errors), `lint` (0 errors, 0 warnings across 109 files), `test` (39/39 Vitest tests across 8 files), `build` (succeeded), `db:validate` (4 migrations valid), `db:types` (synced from `--remote`), `supabase db query --remote` transactional cross-user RLS test `02_phase3_learning_rls_security.sql` (`ALL_PHASE3_RLS_CHECKS_PASSED`), live anon REST rejection (`401`/`42501` across all 11 Phase 3 tables), and Playwright E2E (`1 passed` across `360px`–`1920px`).
- [x] **Master Concepts PDF Curriculum Seed (`140 / 140` seeded):** Extracted all 7 domains × 20 exact concepts (`DSA`, `System Design`, `SQL`, `APIs`, `Microservices`, `Computer Networks`, `Linux`) from `docs/curriculum/Master concepts.pdf` into 28 logical modules, 140 concepts, and 280 origin-tagged activities via additive idempotent migration `20261225120000_phase4_1_seed_master_curriculum.sql` (`source_seeded = true`).
- [ ] **External Owner Actions (from Phase 2):** Configure Google OAuth credentials in Supabase Dashboard (`external.google` currently `false`), configure custom SMTP for `supabase/templates/`, run `supabase/scripts/provision_owner.sql` after `sohammagar2308@gmail.com` registers & confirms email, and run `vercel login` for preview deployment.

## 3. Phase 4 Deliverables (Progress Tracking & Smart Study Planner)

- [x] **Phase 4 Schema, Ownership RLS & Session RPC:** Applied `20261221160000_phase4_progress_and_planner.sql` on remote `gfuzdujvzuqboimelmqe` adding `daily_topic_goal`, `weekly_study_goal_minutes`, topic `target_date`, `confidence_rating`, `last_studied_at`, `total_study_seconds`, `study_sessions` (partial unique live-session & client-key constraints), `daily_goals`, `study_activity_records`, `planner_tasks`, `exam_schedules`, `assignments`, and atomic `complete_study_session` RPC. Regenerated `src/types/database.types.ts` via `npm run db:types`.
- [x] **Real-Time Progress & Study Timer (`TimerContext`, `StudyTimerModal`):** Wall-clock (`Date.now()`) Pomodoro (`25/5`, `50/10`), Stopwatch, and Custom Focus timer with topic/subject linking, distraction-free full-viewport focus overlay, optional Web Audio completion chime, duplicate live-session guards, `localStorage` + DB recovery across page refreshes, and atomic session completion logging.
- [x] **Smart Study Planner, Calendar & Academic Planner (`/app/planner`, `/app/tasks`):** Deterministic plan generator (`src/lib/smartPlanner.ts`) factoring remaining topics, estimated duration, daily study capacity, subject/topic priority, prerequisites, and exam proximity with editable preview; interactive Daily/Weekly/Monthly timezone calendar (`src/components/planner/InteractiveCalendarView.tsx`); recurring tasks (`daily`, `weekdays`, `weekly`) & overdue rescheduling; Exam schedules with countdowns & prep priority recommendations; Assignments/practical submission tracking; and configurable daily/weekly study goals with real local-date streaks.
- [x] **Connected Topic Details & Dashboard (`/app/topics/:topicId`, `/app`):** Topic confidence ratings (`1–5`), target deadlines, actual study duration, Continue Learning recommendations, real `WeeklyStudyChart`, Today's Study Plan checklist, Upcoming Exams/Deadlines countdowns, and Subject-wise learned/mastered breakdown.
- [x] **Phase 4 QA & Security Verification:**
  - `supabase db query --remote --file supabase/tests/03_phase4_planner_rls_security.sql` -> `ALL_PHASE4_RLS_CHECKS_PASSED`
  - `npx supabase db advisors --remote` -> 0 errors (only expected authenticated `SECURITY DEFINER` RPC notices)
  - Live anon REST verification -> HTTP `401` (`42501` permission denied) on all 6 Phase 4 tables
  - `npm run db:validate` -> `Validated 5 SQL migration file(s) successfully.`
  - `npm run typecheck` -> `0` errors
  - `npm run lint` -> `0` errors, `0` warnings across `129` files
  - `npm test` -> `55 / 55` Vitest tests passing across `12` test files
  - `npm run build` -> succeeded (`dist/`)
  - Playwright E2E -> `1 passed (26.7s)` across `360px`–`1920px` (including protected redirects for `/app/planner` and `/app/tasks`)

## 4. Phase 4.1 Stabilization, Curriculum Recovery & Verification (`2026-12-25`)

- **Curriculum Seed Verified (`140 / 140` Concepts Live):** Read `docs/curriculum/Master concepts.pdf` and applied additive migration `20261225120000_phase4_1_seed_master_curriculum.sql` on `gfuzdujvzuqboimelmqe`. Live read-only SQL verification confirmed all 7 starter templates (`dsa`, `system-design`, `sql`, `apis`, `microservices`, `computer-networks`, `linux`) now have `source_seeded = true`, `modules_count = 4`, `topics_count = 20`, `source_activities = 20` (`curriculum_source`), and `exercise_activities = 20` (`suggested_exercise`) — totaling **28 modules, 140 verbatim PDF concepts, and 280 distinguished activities**.
- **Existing Enrollment Impact & Safe Recovery Path:** Remote inspection verified `total_enrollments = 0` and `empty_enrollments = 0` (`total_auth_users = 0`), so zero existing user roadmaps or progress were disrupted. Updated `src/pages/app/AuthenticatedSubjectDetailsPage.tsx` so any pre-seed empty enrollment displays an accurate non-destructive notice without overwriting custom subjects or progress.
- **Roadmap UX & Test Coverage:** Updated `src/pages/app/AuthenticatedRoadmapsPage.tsx` with error retry, empty fallback, enrolled progress bars, and collapsible module/topic previews. Verified verbatim 140-concept sequence in `src/lib/masterCurriculum.test.ts`, client RPC calls in `src/context/LearningContext.test.tsx`, 20-topic curriculum dashboard/planner flow in `Phase3Learning.test.tsx` & `Phase4Planner.test.tsx`, and live `'dsa'` 20-topic enrollment + RLS checks in `supabase/tests/02_phase3_learning_rls_security.sql`.
- **Verification Results (2026-12-25):**
  - `npx supabase migration list --remote`: `6 / 6` migrations (`20261215123000`–`20261225120000`) synced local & remote
  - Live `pg_tables` query: `rowsecurity = true` across all `24` `public` tables
  - `02_phase3_learning_rls_security.sql` (`--remote`): `ALL_PHASE3_RLS_CHECKS_PASSED` (includes real 20-topic `'dsa'` enrollment, duplicate `23505` rejection, and preserved `'mastered'` progress)
  - `03_phase4_planner_rls_security.sql` (`--remote`): `ALL_PHASE4_RLS_CHECKS_PASSED`
  - `npm run typecheck`: `0` errors · `npm run lint`: `0` errors, `0` warnings (`131` files) · `npm run db:validate`: `6` migrations valid
  - `npm test`: `60 / 60` Vitest tests passed across `14` files · `npm run build`: succeeded (`dist/` in `2.48s`)
  - Playwright E2E: `1 passed (25.6s)` (`/` landing, auth validation, protected route redirects including `/app/planner` and `/app/tasks`, `/demo/*` flows across `360px`–`1920px`); live authenticated browser E2E **blocked** (no E2E test credentials configured).

## 5. External Configuration Status & Next Milestone

- **Google OAuth:** `external.google = false` (needs Google Client ID/Secret in Supabase Auth -> Providers -> Google).
- **Custom SMTP:** `external.email = true`, `mailer_autoconfirm = false`; requires Supabase Dashboard Auth SMTP configuration before production scale.
- **Owner Provisioning:** `auth.users = 0`, `user_roles (admin/owner) = 0`; register & confirm `sohammagar2308@gmail.com` then run `supabase/scripts/provision_owner.sql`.
- **Vercel CLI / Hosting:** `npx vercel whoami` -> `Logged out` and `.vercel/` absent (`vercel.json` present); requires interactive `vercel login` + project link.

Phase 4.1 curriculum recovery is **complete**, and the codebase and database are **ready for Phase 5: Knowledge, Practice & Smart Revision** upon explicit approval.
