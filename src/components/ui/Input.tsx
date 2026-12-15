import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label?: string
  readonly hint?: string
  readonly error?: string
  readonly leftIcon?: ReactNode
  readonly rightAction?: ReactNode
}

export function Input({
  label,
  hint,
  error,
  leftIcon,
  rightAction,
  id,
  className = '',
  ...rest
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-navy-ink"
        >
          {label}
        </label>
      ) : null}

      <div className="relative flex items-center">
        {leftIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-text-secondary"
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : hint ? hintId : undefined
          }
          className={[
            'h-11 w-full rounded-xl border bg-card-bg px-3.5 text-sm text-navy-ink placeholder:text-text-muted transition-colors',
            leftIcon ? 'pl-10' : '',
            rightAction ? 'pr-11' : '',
            error
              ? 'border-rose-500 focus:border-rose-600'
              : 'border-border-warm hover:border-orange-primary/40 focus:border-teal-accent',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />

        {rightAction ? (
          <div className="absolute right-2 flex items-center">{rightAction}</div>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-text-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
