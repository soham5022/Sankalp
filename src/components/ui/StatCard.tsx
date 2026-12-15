import type { ReactNode } from 'react'
import { Card } from './Card.tsx'
import { ProgressBar } from './ProgressBar.tsx'

interface StatCardProps {
  readonly label: string
  readonly value: string
  readonly detail?: string
  readonly icon: ReactNode
  readonly iconBgClass?: string
  readonly progress?: number
  readonly progressTone?: 'orange' | 'teal' | 'green' | 'navy'
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  iconBgClass = 'bg-sunrise-100 text-orange-deep',
  progress,
  progressTone = 'orange',
}: StatCardProps) {
  return (
    <Card padding="sm" className="flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-text-secondary">{label}</p>
          <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-ink">
            {value}
          </p>
          {detail ? (
            <p className="mt-0.5 text-xs text-text-muted">{detail}</p>
          ) : null}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
        >
          {icon}
        </div>
      </div>

      {typeof progress === 'number' ? (
        <ProgressBar
          value={progress}
          label={label}
          tone={progressTone}
          height="sm"
        />
      ) : null}
    </Card>
  )
}
