# Changelog — Sankalp

All notable changes to this project will be documented in this file.

## Portfolio branch · 2026-12-30

- Added a local study deck shared by Notes and Revision with per-account storage, card editing, search, bookmarks, deadlines and recall scheduling in IST.
- Added three unit tests and a browser test for card creation, persistence, recall and deletion. Increased the full-site walkthrough timeout for slower test machines. Both Playwright tests and all 63 unit tests passed.
- Kept the remote schema unchanged. No cloud sync or production release is included.

## [0.5.2] — 2026-12-25 (Phase 4.1 Curriculum Recovery: Verified 140 PDF Concepts)

### Added & Changed
- **Idempotent 140-Concept Curriculum Seed (`supabase/migrations/20261225120000_phase4_1_seed_master_curriculum.sql`):** Extracted all 7 categories × 20 verbatim concepts (`DSA`, `System Design`, `SQL`, `APIs`, `Microservices`, `Computer Networks`, `Linux` = 140 concepts) from `docs/curriculum/Master concepts.pdf` into 28 logical modules preserving exact PDF sequence (`0..19`), plus 280 origin-tagged activities (`140` `curriculum_source` provenance items + `140` `suggested_exercise` supplementary drills). Added unique template indexes for idempotency and validated exact 20 × 7 counts inside PostgreSQL before setting `source_seeded = true`.
- **Empty Enrollment Message & Integrity Test:** Updated `src/pages/app/AuthenticatedSubjectDetailsPage.tsx` empty-shell recovery guidance for post-seed contexts and added `src/lib/masterCurriculum.test.ts` verifying all 140 verbatim PDF titles and sequence indices `0..19`. Expanded `supabase/tests/02_phase3_learning_rls_security.sql` to enroll and validate the real `'dsa'` 20-concept template cleanly inside rollback.

### Verified
- `npx supabase migration list --remote` (`6 / 6` migrations synced on `gfuzdujvzuqboimelmqe`), live distinct counts (`7` templates × `4` modules × `20` topics × `20` source + `20` exercise activities, all `source_seeded = true`), `02_phase3_learning_rls_security.sql` & `03_phase4_planner_rls_security.sql` (`ALL_PHASE3_RLS_CHECKS_PASSED` & `ALL_PHASE4_RLS_CHECKS_PASSED`), `npm run typecheck`, `npm run lint` (`0` errors, `0` warnings across 131 files), `npm test` (`60 / 60` across 14 files), `npm run db:validate` (`6` migrations), `npm run build`, and Playwright E2E (`1 passed` in `25.6s`).

## [0.5.1] — 2026-12-25 (Phase 4.1: Stabilization & Curriculum Blocker Verification)

### Added & Changed
- **Roadmap UX Stabilization (`src/pages/app/AuthenticatedRoadmapsPage.tsx`):** Added explicit error retry state, empty published template fallback, real enrolled private progress bars (`computeDetailedProgressStats`), and collapsible ordered curriculum previews (`templateModules` + `templateTopics`).
- **Verification Gap Coverage:** Expanded transactional RLS test (`supabase/tests/02_phase3_learning_rls_security.sql`) to exercise a full synthetic 20-topic / 4-module starter template (`curriculum_source` + `suggested_exercise` activities, `enroll_in_roadmap`, `23505` duplicate prevention, untouched existing `topic_progress`, cross-user isolation, and write-locked global templates). Added `src/context/LearningContext.test.tsx` and 20-topic curriculum integration coverage across `Phase3Learning.test.tsx` and `Phase4Planner.test.tsx`.
- **Documentation & Branch Hygiene (`PROJECT_STATUS.md`, `CHANGELOG.md`):** Corrected stale `main` branch status, documented live external configuration audit (`gfuzdujvzuqboimelmqe` and Vercel CLI), and logged verified curriculum source blocker (`docs/curriculum/Master concepts.pdf` unavailable -> `0 / 140` concepts seeded).

### Verified
- `npx supabase migration list --remote` (`5` migrations synced), `pg_tables` live RLS (`24 / 24` public tables), `02_phase3_learning_rls_security.sql` (`ALL_PHASE3_RLS_CHECKS_PASSED`), `npm run typecheck`, `npm run lint` (`0` errors, `0` warnings across 130 files), `npm test` (`59 / 59` tests across 13 files), `npm run db:validate`, `npm run build`, and Playwright E2E (`1 passed` in `30.2s`); live authenticated E2E remains blocked pending test credentials.

## [0.5.0] — 2026-12-21 (Phase 4: Progress Tracking & Smart Study Planner)

### Added
- **Phase 4 Database Schema, Ownership RLS & Session RPC (`20261221160000_phase4_progress_and_planner.sql`):** Extended `user_preferences` (`daily_topic_goal`, `weekly_study_goal_minutes`), `topics` (`target_date`), and `topic_progress` (`confidence_rating`, `last_studied_at`, `total_study_seconds`); added `study_sessions`, `daily_goals`, `study_activity_records`, `planner_tasks`, `exam_schedules`, and `assignments` with composite ownership foreign keys, partial unique live-session/idempotency constraints, RLS policies (`auth.uid()`), and atomic `complete_study_session` RPC.
- **Timezone, Progress & Deterministic Scheduling Utilities:** Added `src/lib/dateTimezone.ts`, `src/lib/progressStats.ts` (`computeDetailedProgressStats`, `computeStreaksAndGoals`, `recommendContinueLearning`), `src/lib/smartPlanner.ts` (`generateSmartStudyPlan`, `computeAcademicExamPriorities`), and `src/lib/timerStorage.ts`.
- **Contexts, Study Timer & Planner Pages (`/app/planner`, `/app/tasks`):** Implemented `PlannerContext`, `TimerContext`, `StudyTimerModal` (Pomodoro 25/5 & 50/10, Stopwatch, Custom Focus, Distraction-Free overlay, completion chime, wall-clock refresh recovery), `AuthenticatedPlannerPage` (`SmartPlanGeneratorDialog`, `InteractiveCalendarView`, `AcademicPlannerSection`), `AuthenticatedTasksGoalsPage`, topic confidence rating & focus launcher in `AuthenticatedTopicDetailsPage`, and connected `AuthenticatedDashboardPage` (real streaks, daily/weekly goals, today's study plan, exam/deadline countdowns, Continue Learning, and live `WeeklyStudyChart`).

### Verified
- Executed transactional cross-user PostgreSQL RLS suite (`supabase/tests/03_phase4_planner_rls_security.sql` on remote `gfuzdujvzuqboimelmqe` -> `ALL_PHASE4_RLS_CHECKS_PASSED`), `npx supabase db advisors --remote`, live anon REST checks (`401`/`42501` across all 6 Phase 4 tables), `npm run db:validate` (`5` migrations), `npm run db:types` (`--remote`), `npm run typecheck`, `npm run lint` (`0` errors, `0` warnings across 129 files), `npm test` (`55` tests across `12` files), `npm run build`, and Playwright E2E (`1 passed` across `360px`–`1920px`).

## [0.4.0] — 2026-12-21 (Phase 3: Learning Management & Dynamic Roadmaps)

### Added
- **Phase 3 Supabase Schema & RLS (`20261221140000_phase3_learning_management.sql`):** Added `roadmap_templates`, `roadmap_template_modules`, `roadmap_template_topics`, `roadmap_template_activities`, `learning_paths`, `subjects`, `modules`, `topics`, `topic_activities`, `user_roadmap_enrollments`, and `topic_progress` with composite ownership foreign keys, RLS policies (`auth.uid()` + read-only global templates for ordinary users), `handle_new_topic_progress` / `sync_topic_progress_timestamps` triggers, `enroll_in_roadmap` (with `23505` duplicate enrollment prevention), `import_syllabus_into_subject`, and 7 starter template shells (`0` topics seeded pending Master Concepts PDF).
- **Dynamic Learning Context, Metrics & Syllabus Importer:** Built `LearningContext` (`src/context/LearningContext.tsx`), `useLearning`, `src/lib/learningMetrics.ts`, and `src/lib/syllabusImport.ts` supporting CSV (quoted values) and structured outline parsing with preview & confirmation.
- **Connected Authenticated Learning Workspace (`/app/*`):** Implemented `AuthenticatedLearningPage`, `AuthenticatedRoadmapsPage`, `AuthenticatedSubjectDetailsPage`, `AuthenticatedModuleDetailsPage`, `AuthenticatedTopicDetailsPage` (4-state status persistence, difficulty/priority/duration/prerequisites, activities origin tags, prev/next pagination), `LearningEntityDialogs` (including Academic Mode fields and Syllabus Import), live global search in `AuthenticatedLayout`, and live subject/topic metrics on `AuthenticatedDashboardPage`.

### Verified
- Executed transactional cross-user PostgreSQL RLS suite (`supabase/tests/02_phase3_learning_rls_security.sql` on remote `gfuzdujvzuqboimelmqe` -> `ALL_PHASE3_RLS_CHECKS_PASSED`), live anon REST checks (`401`/`42501` across all 11 Phase 3 tables), `npm run db:validate` (`4` migrations), `npm run db:types` (`--remote`), `npm run typecheck`, `npm run lint` (`0` errors, `0` warnings), `npm test` (`39` tests across `8` files), `npm run build`, and Playwright E2E (`1 passed` across `360px`–`1920px`).

## [0.3.0] — 2026-12-15 (Phase 2: Authentication and Database)

### Added
- **Supabase Auth & Session Lifecycle:** Implemented `AuthContext` (`src/context/AuthContext.tsx`), `useAuth`, email/password signup, confirmation email resend, sign-in, password reset, `/auth/callback` (`AuthCallbackPage`), `/reset-password` (`ResetPasswordPage`), `/unauthorized` (`UnauthorizedPage`), and Google OAuth client flow.
- **Route Guards & Redirect Safety:** Added `ProtectedRoute`, `GuestOnlyRoute`, and `AdminRoute` (`src/components/auth/RouteGuards.tsx`) plus `isSafeInternalRedirect` (`src/lib/redirect.ts`) separating authenticated `/app/*` and `/admin` routes from the isolated `/demo/*` preview workspace.
- **Database Schema, RLS & Private Storage:** Added and applied `20261215123000_phase2_auth_foundation.sql`, `20261215124500_grant_authenticated_table_privileges.sql`, and `20261215125000_harden_rls_initplan_and_trigger_grants.sql` covering `profiles`, `user_preferences`, `learning_workspaces`, `user_learning_goals`, `onboarding_status`, `user_roles`, `admin_audit_logs`, private `avatars` storage bucket, `handle_new_user` signup initialization, `complete_onboarding` RPC, `current_user_role` / `is_admin_or_owner` / `is_owner` helpers, `get_admin_foundation_summary` RPC, `provision_confirmed_owner`, transactional RLS verification suite (`supabase/tests/01_phase2_rls_security.sql`), owner provisioning script (`supabase/scripts/provision_owner.sql`), and branded email templates (`supabase/templates/`).
- **Authenticated Workspace & Admin Foundation:** Built `AuthenticatedLayout`, `AuthenticatedDashboardPage`, `AuthenticatedLearningPage`, `AuthenticatedTasksGoalsPage`, `AuthenticatedModuleStubPage`, `RealSettingsPage`, `RealProfilePage`, `RealHelpPage`, `AdminFoundationPage`, `avatarStorage.ts`, and persisted 4-step `OnboardingPage`.

### Fixed & Verified
- Fixed `SubjectCard`/`Card` CSS grid `min-w-0` overflow on 360px mobile viewports and aligned `RealSettingsPage` preference values (`sunrise-cream`, `sunrise-warm`, `high-contrast`, `en`) with PostgreSQL check constraints.
- Eliminated lint warnings across `AuthContext`, `AuthCallbackPage`, and `RouteGuards`, guarded PKCE code exchange against StrictMode double execution, and updated `SystemStatusPage` to Phase 2.
- Verified `npm run typecheck`, `npm run lint` (`0` errors, `0` warnings), `npm test` (`26` tests across `5` files), `npm run build`, `npm run db:validate`, `npm run db:types` (`--remote`), live anon RLS/RPC denial (`401`/`42501`), and Playwright E2E (`1 passed` across `360px`–`1920px`).

## [0.2.0] — 2026-12-15 (Phase 1: Foundation & Cinematic UI)

### Added
- **Brand & Artwork:** Created `SankalpLogo` (full/compact/mark), `JourneyIllustrations` SVG set, `public/favicon.svg`, `public/app-icon.svg`, `public/og-preview.svg`, and three original sunrise mountain illustrations (`src/assets/hero-sunrise-landscape.jpg`, `dashboard-sunrise-banner.jpg`, `motivation-peak-sunrise.jpg`).
- **Design Tokens & Reusable UI Library:** Implemented approved sunrise palette tokens (`src/index.css`, `src/config/theme.ts`), `Button` + `buttonStyles.ts`, `Input`, `Select`, `Dialog`, `Card`, `Badge`, `ProgressBar`, `ProgressRing`, `StatCard`, `Tabs`, `Breadcrumbs`, `Tooltip`, `EmptyState`, `Skeleton`, `ToastProvider`, `PageHeader`, `SearchInput`, `ErrorBoundary`, `SubjectCard`, `AddSubjectModal`, and responsive Recharts `WeeklyStudyChart`.
- **Cinematic Storytelling Landing Page (`/`):** Built all 13 sections (sticky Navbar, Hero with framed realistic dashboard preview, inclusive Product Introduction, 5-stage Learning Journey, Interactive Dashboard Preview with Empty State switcher, 7 alternating Feature previews, 7 Starter + Custom Learning Paths, 3-step How It Works, interactive Focus Timer, Motivational sunrise quote banner, 6-question FAQ accordion, Final CTA, and Footer with Privacy/Terms placeholders).
- **Application Dashboard & Supporting Screens (`/app/*`):** Built collapsible `DashboardLayout` with mobile drawer, `Asia/Kolkata` greeting/date header, global live search dropdown, notifications popover, compact Sunrise Hero card, 5 key metrics, dynamic Subject Cards, Today's Study Plan, Upcoming Revision, Weekly Study Chart, Projects, Empty State mode toggle, and all 14 supporting pages including complete `TopicDetailsPage`.
- **Authentication & Onboarding UI (`/login`, `/signup`, `/forgot-password`, `/onboarding`):** Built sunrise split-screen auth UI with client-side validation (no password persistence), Phase 2 Supabase Auth notices, and 4-step Onboarding flow.
- **Verification & Visual QA:** Expanded unit tests (`16` tests across `4` files) and Playwright E2E + responsive overflow suite (`360px`–`1920px`), capturing and inspecting 7 QA screenshots in `qa/screenshots/`.

## [0.1.0] — 2026-12-15 (Phase 0: Automated Development Foundation)

### Added
- Cloned `https://github.com/soham5022/Sankalp.git`, initialized React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + Motion + Lucide React + React Router DOM v7 scaffold, configured Supabase CLI (`gfuzdujvzuqboimelmqe`), Vercel config (`vercel.json`), Oxlint, Vitest, Playwright, and 11 permanent docs on `main` and `development`.
