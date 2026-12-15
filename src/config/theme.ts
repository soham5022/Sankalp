export const SANKALP_TOKENS = {
  colors: {
    primaryOrange: '#F97316',
    deepOrange: '#EA580C',
    sunriseGold: '#FFB347',
    warmCream: '#FFF8EF',
    pageBg: '#FAF5ED',
    cardBg: '#FFFCF8',
    deepNavy: '#101C35',
    secondaryText: '#526077',
    mutedText: '#64748B',
    tealAccent: '#0D9488',
    tealDeep: '#0F766E',
    successGreen: '#16A34A',
    border: '#EDE2D4',
  },
  timezone: 'Asia/Kolkata',
} as const

export type SubjectAccent = 'orange' | 'teal' | 'navy' | 'gold' | 'green'

export const SUBJECT_ACCENT_STYLES: Record<
  SubjectAccent,
  {
    readonly iconBg: string
    readonly iconText: string
    readonly barColor: string
    readonly badgeTone: 'orange' | 'teal' | 'navy' | 'amber' | 'green'
  }
> = {
  orange: {
    iconBg: 'bg-sunrise-100/80',
    iconText: 'text-orange-deep',
    barColor: 'bg-orange-primary',
    badgeTone: 'orange',
  },
  teal: {
    iconBg: 'bg-teal-100/80',
    iconText: 'text-teal-deep',
    barColor: 'bg-teal-accent',
    badgeTone: 'teal',
  },
  navy: {
    iconBg: 'bg-navy-900/10',
    iconText: 'text-navy-ink',
    barColor: 'bg-navy-ink',
    badgeTone: 'navy',
  },
  gold: {
    iconBg: 'bg-amber-100/80',
    iconText: 'text-amber-700',
    barColor: 'bg-sunrise-gold',
    badgeTone: 'amber',
  },
  green: {
    iconBg: 'bg-emerald-100/80',
    iconText: 'text-emerald-700',
    barColor: 'bg-success-green',
    badgeTone: 'green',
  },
}
