import { Search, X } from 'lucide-react'
import type { InputHTMLAttributes } from 'react'

interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  readonly value: string
  readonly onChange: (value: string) => void
  readonly containerClassName?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search topics, notes, or resources...',
  containerClassName = '',
  className = '',
  'aria-label': ariaLabel = 'Search workspace',
  ...rest
}: SearchInputProps) {
  return (
    <div className={`relative flex items-center ${containerClassName}`.trim()}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-text-secondary"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={`h-10 w-full rounded-xl border border-border-warm bg-card-bg pr-9 pl-10 text-sm text-navy-ink placeholder:text-text-muted transition-colors hover:border-orange-primary/35 focus:border-teal-accent ${className}`.trim()}
        {...rest}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-cream-warm hover:text-navy-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
