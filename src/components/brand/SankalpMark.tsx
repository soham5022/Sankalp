interface SankalpMarkProps {
  readonly compact?: boolean
}

export function SankalpMark({ compact = false }: SankalpMarkProps) {
  return (
    <div className="inline-flex items-center gap-3">
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#FDF8F2" stroke="#F6ECE0" strokeWidth="2" />
        <circle cx="32" cy="24" r="10" fill="#E86F2C" />
        <path d="M10 48L26 26L36 39L43 31L54 48H10Z" fill="#10213A" />
        <path d="M10 48H54" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div className="leading-tight">
        <span className="block font-display text-lg font-bold tracking-tight text-navy-900">
          Sankalp
        </span>
        {!compact && (
          <span className="block text-xs font-medium tracking-wide text-navy-500">
            Learn. Build. Evolve.
          </span>
        )}
      </div>
    </div>
  )
}
