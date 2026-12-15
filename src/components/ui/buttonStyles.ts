export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'teal'
  | 'danger'

export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-orange-primary text-white shadow-xs hover:bg-orange-deep active:translate-y-px border border-transparent',
  secondary:
    'bg-sunrise-100 text-orange-deep hover:bg-sunrise-100/80 border border-orange-primary/20',
  outline:
    'bg-card-bg text-navy-ink border border-border-warm hover:bg-cream-warm hover:border-orange-primary/35',
  ghost:
    'bg-transparent text-navy-700 hover:bg-sunrise-50 hover:text-navy-ink border border-transparent',
  teal: 'bg-teal-accent text-white shadow-xs hover:bg-teal-deep border border-transparent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 border border-transparent',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-sm sm:text-base rounded-2xl gap-2.5',
}

export function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly fullWidth?: boolean
  readonly className?: string
}): string {
  return [
    'inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-55',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}
