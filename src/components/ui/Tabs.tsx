import type { ReactNode } from 'react'

export interface TabItem<T extends string> {
  readonly id: T
  readonly label: string
  readonly count?: number
  readonly icon?: ReactNode
}

interface TabsProps<T extends string> {
  readonly items: readonly TabItem<T>[]
  readonly value: T
  readonly onChange: (value: T) => void
  readonly ariaLabel?: string
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Section tabs',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-border-warm bg-cream-warm p-1"
    >
      {items.map((item) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm',
              active
                ? 'bg-card-bg text-navy-ink shadow-xs'
                : 'text-text-secondary hover:text-navy-ink',
            ].join(' ')}
          >
            {item.icon ? <span className="shrink-0">{item.icon}</span> : null}
            <span>{item.label}</span>
            {typeof item.count === 'number' ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  active
                    ? 'bg-sunrise-100 text-orange-deep'
                    : 'bg-cream-300/70 text-text-secondary'
                }`}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
