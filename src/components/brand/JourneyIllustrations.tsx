export type JourneyIllustrationKind =
  | 'discover'
  | 'learn'
  | 'practice'
  | 'revise'
  | 'master'

interface JourneyIllustrationProps {
  readonly kind: JourneyIllustrationKind
  readonly className?: string
}

export function JourneyIllustration({
  kind,
  className = 'h-16 w-16',
}: JourneyIllustrationProps) {
  switch (kind) {
    case 'discover':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect width="80" height="80" rx="20" fill="#FFF5EB" />
          <circle cx="40" cy="40" r="22" stroke="#F97316" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="40" cy="40" r="14" fill="#FFF8EF" stroke="#EDE2D4" strokeWidth="2" />
          <path d="M46 34L42 42L34 46L38 38L46 34Z" fill="#EA580C" />
          <circle cx="40" cy="40" r="2.5" fill="#101C35" />
        </svg>
      )
    case 'learn':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect width="80" height="80" rx="20" fill="#F0FDFA" />
          <path d="M18 27C27 23 35 25 40 30C45 25 53 23 62 27V54C53 50 45 52 40 57C35 52 27 50 18 54V27Z" fill="#FFFCF8" stroke="#0D9488" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 30V57" stroke="#0D9488" strokeWidth="2.2" />
          <path d="M24 35H34M24 42H34M46 35H56M46 42H56" stroke="#FFB347" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    case 'practice':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect width="80" height="80" rx="20" fill="#FFF5EB" />
          <rect x="18" y="22" width="44" height="36" rx="10" fill="#101C35" />
          <path d="M29 36L24 40L29 44M51 36L56 40L51 44M43 33L37 47" stroke="#FFB347" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="22" r="7" fill="#F97316" />
          <path d="M57.5 22L59.5 24L63 20" stroke="#FFF8EF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'revise':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect width="80" height="80" rx="20" fill="#F0FDFA" />
          <path d="M56 36C54 27 46 21 37 22C28 23 22 30 22 39" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 44C26 53 34 59 43 58C52 57 58 50 58 41" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
          <path d="M52 38L57 38L59 33M28 42L23 42L21 47" stroke="#101C35" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="40" r="6" fill="#FFB347" />
        </svg>
      )
    case 'master':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect width="80" height="80" rx="20" fill="#FFF8EF" />
          <circle cx="40" cy="30" r="12" fill="#FFB347" />
          <path d="M16 58L34 35L45 48L53 38L64 58H16Z" fill="#101C35" />
          <path d="M45 48V23" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M45 23L56 26.5L45 30V23Z" fill="#F97316" />
          <path d="M16 58H64" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
  }
}
