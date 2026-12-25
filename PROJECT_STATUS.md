# Project Status — Sankalp

**Active Phase:** Phase 4.1 — Stabilization & Curriculum Blocker Verification (`docs/curriculum/Master concepts.pdf` unavailable -> `0 / 140` concepts seeded; roadmap UX, 20-topic enrollment/RLS tests, client integration tests, and Phase 4 integration verified; awaiting Master Concepts PDF + Phase 2 external owner actions)  
**Last Updated:** 2026-12-25 (`Asia/Kolkata`)  
**Repository:** `https://github.com/soham5022/Sankalp.git`  
**Branches:** `main` (synchronized at `9988e01` through Phase 4), `development` (Phases 1–4.1 active implementation)  
**Supabase Project:** `Sankalp` (`gfuzdujvzuqboimelmqe`, `eu-west-1`, PostgreSQL `17.12`)  
**Vercel Scope / Project:** `soham5022s-projects` / `sankalp`

## 1. Environment & CLI Ledger

| Tool | Version | Status | Notes |
| --- | --- | --- | --- |
| Node.js | `v24.17.0` | Verified | Active runtime |
| npm | `12.0.2` | Verified | Package manager |
| Git | `2.47.1.windows.1` | Verified | Remote `origin` configured; `main` and `development` branches |
| GitHub CLI (`gh`) | `2.106.1` | Installed / Logged out | `git` pushes cleanly via Git Credential Manager; run `gh auth login` only if CLI PRs are desired |
| Supabase CLI | `3.6.0` | Verified & Linked | Linked to `gfuzdujvzuqboimelmqe`; 5 migrations applied (`20261215123000`–`20261221160000`) and types synced |
| Vercel CLI | `69.2.0` | Installed / Logged out | Still logged out; awaiting interactive `vercel login` before linking and preview deploy |
| Docker Desktop | Not installed | Not available | Required only for local container stack (`supabase start`) |

## 2. Phase 1–3 Deliverables

- [x] **Design System, Landing & Public Demo (`/`, `/demo/*`):** Sunrise tokens, `SankalpLogo`, 13-section landing showcase, isolated `PreviewWorkspaceContext` demo dashboard and 15 supporting demo pages, plus responsive 360px–1920px QA (`8` screenshots in `qa/screenshots/`).
- [x] **Supabase Auth & Route Guards:** Real Supabase Auth (`AuthContext`) supporting email signup, email confirmation/resend, password sign-in, password reset (`/forgot-password`, `/reset-password`), `/auth/callback`, `/unauthorized`, `/status`, and `ProtectedRoute` / `GuestOnlyRoute` / `AdminRoute` with `isSafeInternalRedirect`.
- [x] **Phase 2 & 3 PostgreSQL Schema, RLS & Storage:** Applied `20261215123000`, `20261215124500`, `20261215125000`, and `20261221140000_phase3_learning_management.sql` on remote `gfuzdujvzuqboimelmqe`. Added `roadmap_templates`, `roadmap_template_modules`, `roadmap_template_topics`, `roadmap_template_activities`, `learning_paths`, `subjects`, `modules`, `topics`, `topic_activities`, `user_roadmap_enrollments`, `topic_progress`, `enroll_in_roadmap`, and `import_syllabus_into_subject` with composite ownership FKs, RLS policies, and duplicate enrollment prevention (`23505`).
- [x] **Dynamic Learning Hierarchy, Academic Mode & Syllabus Import (`/app/learning`, `/app/roadmaps`, `/app/subjects/:subjectId`, `/app/subjects/:subjectId/modules/:moduleId`):** Full CRUD, display reordering, archiving, search/filtering, customizable Academic Mode (`degree_course`, `branch`, `semester`, `subject_code`), structured text/CSV syllabus parser with live preview & confirmation (`src/lib/syllabusImport.ts`), and 7 reusable starter roadmap template headers (`dsa`, `system-design`, `sql`, `apis`, `microservices`, `computer-networks`, `linux`).
- [x] **Topic Details & Live Dashboard (`/app/topics/:topicId`, `/app`):** 4-state status persistence (`Not Started`, `Learning`, `Learned`, `Mastered`), difficulty/priority/duration/prerequisites, curriculum vs suggested vs personal activities, prev/next topic pagination, and real dashboard completion metrics (`Total`, `Completed`, `Remaining`, `Subject-wise progress`, `Continue Learning`, `Add Subject`, honest empty states).
- [x] **QA & Security Verification:** `typecheck` (0 errors), `lint` (0 errors, 0 warnings across 109 files), `test` (39/39 Vitest tests across 8 files), `build` (succeeded), `db:validate` (4 migrations valid), `db:types` (synced from `--remote`), `supabase db query --remote` transactional cross-user RLS test `02_phase3_learning_rls_security.sql` (`ALL_PHASE3_RLS_CHECKS_PASSED`), live anon REST rejection (`401`/`42501` across all 11 Phase 3 tables), and Playwright E2E (`1 passed` across `360px`–`1920px`).
- [ ] **Master Concepts PDF Curriculum Seed (`0 / 140` seeded):** The 7 starter template records are seeded (`source_seeded = false`, `template_topics = 0`) because the Master Concepts PDF was not present in the workspace; no replacement topics were invented.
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

## 4. Phase 4.1 Stabilization, Curriculum Audit & External Configuration (`2026-12-25`)

- **Curriculum Source Audit (`0 / 140` Seeded — Blocked):** Verified `docs/curriculum/Master concepts.pdf` is absent (`0` PDFs in workspace). Per strict anti-fabrication rules, curriculum ingestion was stopped cleanly. Live remote query on `gfuzdujvzuqboimelmqe` confirmed all `7` starter templates (`dsa`, `system-design`, `sql`, `apis`, `microservices`, `computer-networks`, `linux`) retain `expected_concept_count = 20`, `source_seeded = false`, and `topic_count = 0`.
- **Existing Enrollment Impact & Safe Recovery Path:** Remote inspection verified `total_enrollments = 0` and `empty_enrollments = 0` (`total_auth_users = 0`), so no live user subjects or progress are impacted. When the PDF is supplied, starter template tables will be populated additively while leaving any user-edited private subjects untouched; any future empty enrollment (`topic_count = 0`, no progress) can be safely recovered via opt-in backfill or re-enrollment without deleting custom data.
- **Stabilized Roadmap UX & Test Coverage:** Updated `src/pages/app/AuthenticatedRoadmapsPage.tsx` with explicit error retry handling, empty template state, enrolled private `ProgressBar` completion readouts, and collapsible ordered module/topic curriculum previews. Expanded `supabase/tests/02_phase3_learning_rls_security.sql` to validate full 20-topic (4-module) enrollment, activity origin separation (`curriculum_source` vs `suggested_exercise`), duplicate `23505` rejection, cross-user isolation, and preservation of existing `topic_progress`. Added `src/context/LearningContext.test.tsx` (`enrollInRoadmap`, `23505` mapping, `importSyllabus`, `setTopicStatus`, `setTopicConfidence`) and 20-topic curriculum integration checks in `Phase3Learning.test.tsx` & `Phase4Planner.test.tsx`.
- **Verification Results (2026-12-25):**
  - `npx supabase migration list --remote`: `5` migrations (`20261215123000`–`20261221160000`) synced local & remote
  - Live `pg_tables` query: `rowsecurity = true` across all `24` `public` tables
  - `02_phase3_learning_rls_security.sql` (`--remote`): `ALL_PHASE3_RLS_CHECKS_PASSED`
  - `npm run typecheck`: `0` errors · `npm run lint`: `0` errors, `0` warnings (`130` files) · `npm run db:validate`: `5` migrations valid
  - `npm test`: `59 / 59` Vitest tests passed across `13` files · `npm run build`: succeeded (`dist/` in `3.39s`)
  - Playwright E2E: `1 passed (30.2s)` (`/` landing, auth validation, protected route redirects including `/app/planner` and `/app/tasks`, `/demo/*` flows across `360px`–`1920px`); live authenticated browser E2E **blocked** (no E2E test user credentials configured).

## 5. External Configuration Status & Next Milestone

- **Google OAuth:** `external.google = false` (needs Google Client ID/Secret in Supabase Auth -> Providers -> Google).
- **Custom SMTP:** `external.email = true`, `mailer_autoconfirm = false`; custom SMTP cannot be verified via public auth settings and requires Supabase Dashboard Auth SMTP configuration before production scale.
- **Owner Provisioning:** `auth.users = 0`, `user_roles (admin/owner) = 0`; register & confirm `sohammagar2308@gmail.com` then run `supabase/scripts/provision_owner.sql`.
- **Vercel CLI / Hosting:** `npx vercel whoami` -> `Logged out` and `.vercel/` absent (`vercel.json` present); requires interactive `vercel login` + project link.

Once `docs/curriculum/Master concepts.pdf` is supplied for the 140-concept migration seed and external owner setup completes, the project is ready for **Phase 5: Revision, Notes & Resource Management**.
