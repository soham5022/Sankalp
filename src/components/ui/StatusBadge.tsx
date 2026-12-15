type BadgeTone = 'verified' | 'sunrise' | 'teal' | 'neutral'

interface StatusBadgeProps {
  readonly label: string
  readonly tone?: BadgeTone
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  verified: 'bg-teal-100 text-teal-600 border-teal-500/20',
  sunrise: 'bg-sunrise-100 text-sunrise-600 border-sunrise-500/20',
  teal: 'bg-teal-100 text-teal-600 border-teal-500/20',
  neutral: 'bg-cream-200/70 text-navy-700 border-cream-200',
}

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  )
}
