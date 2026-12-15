import { useId } from 'react'

interface SankalpLogoProps {
  readonly variant?: 'full' | 'compact' | 'mark'
  readonly size?: 'sm' | 'md' | 'lg'
  readonly className?: string
}

const ICON_SIZES = {
  sm: 32,
  md: 40,
  lg: 48,
} as const

export function SankalpLogo({
  variant = 'full',
  size = 'md',
  className = '',
}: SankalpLogoProps) {
  const uid = useId().replace(/:/g, '')
  const sunGradId = `sankalp-sun-${uid}`
  const bgGradId = `sankalp-bg-${uid}`
  const px = ICON_SIZES[size]

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`.trim()}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-xs"
      >
        <defs>
          <linearGradient id={bgGradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFF8EF" />
            <stop offset="1" stopColor="#FDE8D2" />
          </linearGradient>
          <linearGradient id={sunGradId} x1="32" y1="12" x2="32" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFB347" />
            <stop offset="1" stopColor="#F97316" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill={`url(#${bgGradId})`} />
        <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" stroke="#EDE2D4" strokeWidth="2.5" />
        <circle cx="32" cy="27" r="11" fill={`url(#${sunGradId})`} />
        <path
          d="M32 10V13M19 15L21.5 17.5M45 15L42.5 17.5"
          stroke="#EA580C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M9 49L25 27L35 39L43 30L55 49H9Z" fill="#101C35" />
        <path d="M25 27L31 35L27 38L21 33L25 27Z" fill="#FFF8EF" fillOpacity="0.22" />
        <path d="M35 39V22" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M35 22L44 25.2L35 28.5V22Z" fill="#F97316" />
        <path d="M9 49H55" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" />
      </svg>

      {variant !== 'mark' && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-extrabold tracking-tight text-navy-ink ${
              size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg'
            }`}
          >
            SANKALP
          </span>
          {variant === 'full' && (
            <span className="mt-1 text-[9.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-text-secondary uppercase">
              Learn. Build. Evolve.
            </span>
          )}
        </span>
      )}
    </span>
  )
}
