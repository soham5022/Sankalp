# Design System — Sankalp

## 1. Visual Direction

Sankalp uses a **premium cinematic sunrise** visual identity built to feel calm, motivational, and distraction-free:

- **Warm Cream Canvas:** Reduces visual glare and creates an editorial study-journal warmth.
- **Sunrise Orange & Horizon Teal Accents:** Signal active progress, momentum, and verified completion without neon fatigue.
- **Deep Navy Typography:** High-contrast, grounded editorial legibility across headings and body copy.
- **Mountain-Inspired Identity:** Minimal geometric peaks paired with a rising sun in `SankalpMark` (`src/components/brand/SankalpMark.tsx` and `public/favicon.svg`), symbolizing steady climb and clarity.

## 2. Color Tokens (`src/index.css`)

| Token | Hex | Usage |
| --- | --- | --- |
| `--color-cream-50` | `#fffdf9` | Elevated card surfaces and sticky headers |
| `--color-cream-100` | `#fdf8f2` | Primary page canvas background |
| `--color-cream-200` | `#f6ece0` | Subtle borders, dividers, and secondary pills |
| `--color-navy-950` | `#0a1628` | Maximum-contrast accents |
| `--color-navy-900` | `#10213a` | Primary headings and strong ink |
| `--color-navy-700` | `#2b4263` | Body text and navigation links |
| `--color-navy-500` | `#556a87` | Captions, timestamps, and metadata |
| `--color-sunrise-500` | `#e86f2c` | Primary CTA buttons, brand sun, active badges |
| `--color-sunrise-600` | `#cf5919` | Hover state for primary actions and active nav text |
| `--color-sunrise-100` | `#fde8da` | Active route pills and sunrise highlights |
| `--color-teal-600` | `#0f766e` | Focus outlines, verified indicators, horizon line |
| `--color-teal-500` | `#14b8a6` | Secondary horizon accents |
| `--color-teal-100` | `#d9f3ef` | Verified / healthy status badge surfaces |

## 3. Typography & Layout

- **Display Font:** `Plus Jakarta Sans`, `Inter`, `Segoe UI`, sans-serif
- **Body Font:** `Inter`, `Segoe UI`, system-ui, sans-serif
- **Container Rhythm:** `max-w-5xl` centered layout in Phase 0 shell (`src/components/layout/AppShell.tsx`) expanding cleanly for full-bleed Phase 1 sunrise storytelling sections.
- **Responsive Breakpoints:** Mobile-first grid and flex wrapping; clear tap targets and `focus-visible` outlines (`2px solid var(--color-teal-600)`).

## 4. Motion & Reduced-Motion Accessibility

- All animations wrap inside `<MotionConfig reducedMotion="user">` at the root (`src/App.tsx`).
- `src/index.css` includes `@media (prefers-reduced-motion: reduce)` resetting `scroll-behavior: auto` and compressing CSS transition/animation durations so users sensitive to motion experience instant, crisp transitions.
- Avoid gratuitous parallax, bouncing loaders, or distracting continuous loops inside study views.
