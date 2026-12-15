import { motion } from 'motion/react'

interface ProgressBarProps {
  readonly value: number
  readonly max?: number
  readonly label?: string
  readonly tone?: 'orange' | 'teal' | 'green' | 'navy'
  readonly height?: 'sm' | 'md'
}

const BAR_COLORS = {
  orange: 'bg-orange-primary',
  teal: 'bg-teal-accent',
  green: 'bg-success-green',
  navy: 'bg-navy-ink',
} as const

export function ProgressBar({
  value,
  max = 100,
  label = 'Progress',
  tone = 'orange',
  height = 'md',
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max
  const percent = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)))

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={`w-full overflow-hidden rounded-full bg-cream-300/75 ${
        height === 'sm' ? 'h-1.5' : 'h-2.5'
      }`}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`h-full rounded-full ${BAR_COLORS[tone]}`}
      />
    </div>
  )
}
