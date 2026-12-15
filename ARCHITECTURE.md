# Architecture — Sankalp

## 1. System Overview

Sankalp is a React + TypeScript single-page application built around a warm sunrise visual system, modular UI architecture, lazy-loaded route bundles, and a future Supabase (PostgreSQL, Auth, Storage) backend hosted on Vercel.

## 2. Technology Stack

| Layer | Technology | Role |
| --- | --- | --- |
| UI Framework | React `19.3.1` + TypeScript `~7.0.2` | Component model and strict static typing |
| Build Tool | Vite `8.4.3` (`@vitejs/plugin-react`) | Fast HMR and chunk-split production bundling |
| Styling | Tailwind CSS `4.3.5` (`@tailwindcss/vite`) | Centralized `@theme` tokens and responsive utilities |
| Routing | React Router DOM `7.18.7` | Lazy-loaded SPA routes with `vercel.json` fallback rewrite |
| Animation | Motion `15.0.2` (`motion/react`) | Subtle UI motion with `reducedMotion="user"` |
| Icons | Lucide React `1.91.0` | Consistent UI iconography |
| Charts | Recharts `3.11.3` | Responsive weekly study activity bar charts |
| Backend / BaaS | `@supabase/supabase-js` `2.120.0` | Client factory wired for Phase 2+ Auth, DB, and Storage |
| Unit Tests | Vitest `5.1.2` + Testing Library + jsdom | Component, logic, and route tests |
| Browser Tests | Playwright `1.66.0` (Chromium) | End-to-end navigation, responsiveness, and visual QA |
| Linter | Oxlint `1.98.0` | Fast React, TypeScript, and Oxc lint checks |

## 3. Repository Directory Structure

```text
├── e2e/                     # Playwright E2E, viewport responsiveness, & screenshot suite
├── public/                  # Static brand assets (favicon.svg, app-icon.svg, og-preview.svg)
├── qa/screenshots/          # Visual QA screenshots across desktop and mobile flows
├── scripts/                 # Developer scripts (db:types, db:validate)
├── src/
│   ├── assets/              # Original sunrise mountain artwork (.jpg) bundled by Vite
│   ├── components/
│   │   ├── auth/            # Split-screen sunrise AuthLayout
│   │   ├── brand/           # SankalpLogo and JourneyIllustrations SVGs
│   │   ├── charts/          # Responsive Recharts WeeklyStudyChart
│   │   ├── common/          # React ErrorBoundary
│   │   ├── landing/         # Modular 13-section landing page modules
│   │   ├── layout/          # Collapsible DashboardLayout & mobile drawer
│   │   ├── learning/        # Dynamic SubjectCard, SubjectIcon, AddSubjectModal
│   │   └── ui/              # Reusable UI component library (Button, Input, Dialog, etc.)
│   ├── config/              # Typed env loader and centralized theme tokens
│   ├── context/             # Isolated in-memory PreviewWorkspaceContext & ToastContext
│   ├── data/                # Clearly labeled Phase 1 preview datasets
│   ├── hooks/               # Typed hooks (usePreviewWorkspace, useToast)
│   ├── lib/                 # Guarded Supabase client factory
│   ├── pages/
│   │   ├── app/             # Dashboard + 14 supporting application views
│   │   └── auth/            # Login, Signup, Forgot Password, Onboarding UI
│   ├── test/                # Vitest setup & DOM observer shims
│   ├── types/               # Learning domain models & generated Supabase types
│   └── utils/               # Asia/Kolkata date & greeting helpers
├── supabase/                # Supabase CLI config (config.jsonc), migrations/, tests/
└── vercel.json              # Vercel Vite framework, SPA rewrite, & security headers
```

## 4. Architectural Principles

- **Preview Isolation (`Phase 1`):** `PreviewWorkspaceContext` runs strictly in-memory with clearly labeled illustrative data and a toggleable Empty State (`Sample Progress` vs `New Learner Empty State`). No passwords or sensitive personal data are written to `localStorage` or pushed to Supabase prematurely.
- **Dynamic Subject Architecture:** Subjects are modeled as an extensible list supporting starter engineering domains, college coursework, competitive exam prep, and user-created custom roadmaps without hardcoded limits.
- **Performance & Code Splitting:** Route screens (`/app/*`, `/login`, `/signup`, `/onboarding`, `/status`) and `WeeklyStudyChart` are lazy-loaded via `React.lazy` + `Suspense`, keeping the initial landing page payload lightweight.
