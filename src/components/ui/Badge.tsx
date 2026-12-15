import type { ReactNode } from 'react'

export type BadgeTone =
  | 'orange'
  | 'teal'
  | 'green'
  | 'navy'
  | 'amber'
  | 'cream'
  | 'rose'

interface BadgeProps {
  readonly children: ReactNode
  readonly tone?: BadgeTone
  readonly className?: string
}

const BADGE_CLASSES: Record<BadgeTone, string> = {
  orange: 'bg-sunrise-100 text-orange-deep border-orange-primary/20',
  teal: 'bg-teal-100 text-teal-deep border-teal-accent/25',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  navy: 'bg-navy-900/8 text-navy-ink border-navy-900/15',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  cream: 'bg-cream-warm text-text-secondary border-border-warm',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
}

export function Badge({
  children,
  tone = 'cream',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  )
}
