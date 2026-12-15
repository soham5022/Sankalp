import type { ReactNode } from 'react'

interface SurfaceCardProps {
  readonly children: ReactNode
  readonly className?: string
}

export function SurfaceCard({ children, className = '' }: SurfaceCardProps) {
  return (
    <section
      className={`rounded-2xl border border-cream-200 bg-cream-50/90 p-6 shadow-sm ${className}`.trim()}
    >
      {children}
    </section>
  )
}
