import { Link } from 'react-router-dom'
import { SurfaceCard } from '../components/ui/SurfaceCard.tsx'

export function NotFoundPage() {
  return (
    <SurfaceCard className="mx-auto max-w-lg text-center">
      <p className="text-xs font-semibold tracking-wider text-sunrise-600 uppercase">
        404
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold text-navy-900">
        Route not found
      </h1>
      <p className="mt-2 text-sm text-navy-700">
        The requested workspace path does not exist in this Phase 0 foundation.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex items-center justify-center rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
      >
        Return to Foundation
      </Link>
    </SurfaceCard>
  )
}
