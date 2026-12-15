import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly children: ReactNode
  readonly padding?: 'none' | 'sm' | 'md' | 'lg'
  readonly interactive?: boolean
}

const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
} as const

export function Card({
  children,
  padding = 'md',
  interactive = false,
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={[
        'min-w-0 rounded-2xl border border-border-warm bg-card-bg shadow-xs',
        PADDING_CLASSES[padding],
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-primary/35 hover:shadow-md'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardTitle({
  children,
  className = '',
}: {
  readonly children: ReactNode
  readonly className?: string
}) {
  return (
    <h3
      className={`font-display text-base font-bold text-navy-ink ${className}`.trim()}
    >
      {children}
    </h3>
  )
}

export function CardDescription({
  children,
  className = '',
}: {
  readonly children: ReactNode
  readonly className?: string
}) {
  return (
    <p className={`text-sm text-text-secondary ${className}`.trim()}>
      {children}
    </p>
  )
}
