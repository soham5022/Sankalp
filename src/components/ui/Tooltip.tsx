import type { ReactNode } from 'react'

interface TooltipProps {
  readonly content: string
  readonly children: ReactNode
}

export function Tooltip({ content, children }: TooltipProps) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 rounded-lg bg-navy-ink px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-cream-warm opacity-0 shadow-md transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {content}
      </span>
    </span>
  )
}
