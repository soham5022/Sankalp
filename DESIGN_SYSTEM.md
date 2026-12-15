# Design System — Sankalp

## 1. Visual Direction

Sankalp uses a **premium cinematic sunrise** visual identity built to feel calm, motivational, and distraction-free:

- **Warm Cream Canvas:** `#FAF5ED` page canvas and `#FFF8EF` warm cream bands eliminate harsh glare.
- **Card Surfaces & Borders:** `#FFFCF8` card surfaces framed with warm `#EDE2D4` hairline borders and subtle elevation.
- **Sunrise Orange & Horizon Teal Accents:** `#F97316` / `#EA580C` primary calls-to-action paired with `#FFB347` golden accents, `#0D9488` teal secondary markers, and `#16A34A` completion indicators.
- **Deep Navy Typography:** `#101C35` primary ink and `#526077` / `#64748B` secondary copy for crisp WCAG AA contrast.
- **Original Sunrise Artwork & Mountain Brand Identity:** Three cohesive sunrise mountain illustrations stored locally in `src/assets/` (`hero-sunrise-landscape.jpg`, `dashboard-sunrise-banner.jpg`, `motivation-peak-sunrise.jpg`) paired with `SankalpLogo`, `JourneyIllustrations`, `public/favicon.svg`, `public/app-icon.svg`, and `public/og-preview.svg`.

## 2. Color Tokens (`src/index.css` & `src/config/theme.ts`)

| Token | Hex | Usage |
| --- | --- | --- |
| `--color-orange-primary` | `#F97316` | Primary buttons, progress highlights, brand sun |
| `--color-orange-deep` | `#EA580C` | Button hover states, active links, emphasis |
| `--color-sunrise-gold` | `#FFB347` | Sunrise gradients, secondary chart bars, highlights |
| `--color-cream-warm` | `#FFF8EF` | Hero banners, warm highlights, muted input shells |
| `--color-page-bg` | `#FAF5ED` | Primary application and landing background |
| `--color-card-bg` | `#FFFCF8` | Cards, dialogs, sidebar, sticky header surfaces |
| `--color-navy-ink` | `#101C35` | Headings, high-emphasis copy, dark contrast overlays |
| `--color-text-secondary` | `#526077` | Accessible body descriptions and secondary labels |
| `--color-text-muted` | `#64748B` | Captions, placeholders, subtle metadata |
| `--color-teal-accent` | `#0D9488` | Focus rings, secondary accents, verified badges |
| `--color-success-green` | `#16A34A` | Completed milestones and completion states |
| `--color-border-warm` | `#EDE2D4` | Card borders, dividers, progress tracks |

## 3. Component System (`src/components/`)

- **UI Primitives (`src/components/ui/`):** `Button` (`buttonStyles.ts`), `Input`, `Select`, `Dialog`, `Card`, `Badge`, `ProgressBar`, `ProgressRing`, `StatCard`, `Tabs`, `Breadcrumbs`, `Tooltip`, `EmptyState`, `Skeleton`, `ToastProvider`, `PageHeader`, `SearchInput`.
- **Domain & Visualization:** `SubjectCard`, `AddSubjectModal`, `SubjectIcon`, `WeeklyStudyChart` (Recharts), `SankalpLogo`, `JourneyIllustrations`, `ErrorBoundary`.
- **Responsive Breakpoints:** Verified cleanly from `360px` and `390px` mobile drawers up through `768px`, `1024px`, `1440px`, and `1920px` desktop grids without horizontal overflow.

## 4. Motion & Reduced-Motion Accessibility

- Root wrapped in `<MotionConfig reducedMotion="user">` (`src/App.tsx`).
- `src/index.css` applies `@media (prefers-reduced-motion: reduce)` across scroll behavior, transitions, and keyframe animations.
- Animations are limited to subtle hero entrances, smooth sidebar collapse, and restrained progress bar transitions without scroll hijacking or blank-content traps.
