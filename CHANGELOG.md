# Changelog — Sankalp

All notable changes to this project will be documented in this file.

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
