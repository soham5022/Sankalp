# Changelog — Sankalp

All notable changes to this project will be documented in this file.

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
