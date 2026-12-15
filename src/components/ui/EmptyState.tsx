import type { ReactNode } from 'react'
import { Card } from './Card.tsx'

interface EmptyStateProps {
  readonly icon: ReactNode
  readonly title: string
  readonly description: string
  readonly action?: ReactNode
  readonly secondaryAction?: ReactNode
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <Card
      padding="lg"
      className="flex flex-col items-center justify-center border-dashed border-orange-primary/30 bg-cream-warm/65 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sunrise-100 text-orange-deep">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-navy-ink">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-text-secondary">
        {description}
      </p>
      {action || secondaryAction ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </Card>
  )
}
