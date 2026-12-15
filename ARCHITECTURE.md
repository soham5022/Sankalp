# Architecture — Sankalp

## 1. System Overview

Sankalp is a single-page React + TypeScript application backed by Supabase (PostgreSQL, Auth, Storage) and hosted on Vercel. Supabase acts as the single source of truth for authentication, curriculum taxonomy, learner progress, and server-enforced authorization.

## 2. Technology Stack

| Layer | Technology | Role |
| --- | --- | --- |
| UI Framework | React 19 + TypeScript 7 | Component model and strict static typing |
| Build Tool | Vite 8 (`@vitejs/plugin-react`) | Fast HMR and production bundling |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Design token variables (`@theme`) and utility classes |
| Routing | React Router DOM v7 | Client-side SPA routing with Vercel fallback rewrite |
| Animation | Motion (`motion/react`) | Subtle motion primitives with `reducedMotion="user"` |
| Icons | Lucide React | Crisp, consistent vector UI iconography |
| Backend / BaaS | `@supabase/supabase-js` v2 | Auth, PostgREST database access, Storage |
| Charts *(Phase 6)* | Recharts | Learning analytics visualizations |
| Exports *(Phase 7)* | Excel / CSV export engine | Structured reporting spreadsheets |
| Unit Tests | Vitest + Testing Library + jsdom | Component and configuration verification |
| Browser Tests | Playwright (Chromium) | End-to-end rendering and navigation smoke checks |
| Linter | Oxlint | Fast React, TypeScript, and Oxc lint checks |

## 3. Repository Directory Structure

```text
├── e2e/                     # Playwright browser smoke & E2E suites
├── public/                  # Static assets served directly (favicon.svg)
├── scripts/                 # Developer automation scripts (type gen, migration lint)
├── src/
│   ├── components/
│   │   ├── brand/           # Sankalp logo mark and brand elements
│   │   ├── layout/          # Responsive AppShell header/main/footer
│   │   └── ui/              # Reusable cards, badges, and UI primitives
│   ├── config/              # Typed environment variable parsing and validation
│   ├── data/                # Static Phase 0 metadata (Master Roadmap phases)
│   ├── lib/                 # Supabase client factory and shared helpers
│   ├── pages/               # Route-level page components
│   ├── test/                # Vitest setup and DOM matchers
│   └── types/               # Generated Supabase Database types
├── supabase/
│   ├── config.jsonc         # Supabase CLI local stack configuration
│   ├── migrations/          # Versioned SQL schema & RLS migrations
│   └── tests/               # Database / pgTAP tests
├── vercel.json              # Vercel Vite framework & SPA rewrite config
└── vite.config.ts           # Vite + React + Tailwind v4 configuration
```

## 4. Architectural Principles

- **Environment Isolation:** `src/config/env.ts` reads only public `VITE_*` variables and fails gracefully into a read-only status state when unset.
- **Database-Driven Curriculum:** Curriculum hierarchy (`courses -> subjects -> modules -> topics`) is designed to live in PostgreSQL so no fixed curriculum size or subject limit exists in code.
- **Incremental Phase Hydration:** Phase 0 provides the shell, routing, tooling, and typed client boundary without prematurely implementing UI or database workflows scheduled for Phases 1–7.
