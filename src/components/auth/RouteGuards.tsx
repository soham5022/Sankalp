import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import { isSafeInternalRedirect } from '../../lib/redirect.ts'
import { WorkspaceSkeleton } from '../ui/Skeleton.tsx'

export function ProtectedRoute({
  children,
  requireOnboardingComplete = true,
}: {
  readonly children: ReactNode
  readonly requireOnboardingComplete?: boolean
}) {
  const { session, loading, dataLoading, onboardingStatus } = useAuth()
  const location = useLocation()

  if (loading || (session && dataLoading && !onboardingStatus)) {
    return <WorkspaceSkeleton />
  }

  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (
    requireOnboardingComplete &&
    onboardingStatus &&
    !onboardingStatus.completed &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}

export function GuestOnlyRoute({ children }: { readonly children: ReactNode }) {
  const { session, loading, dataLoading, onboardingStatus } = useAuth()
  const location = useLocation()

  if (loading || (session && dataLoading && !onboardingStatus)) {
    return <WorkspaceSkeleton />
  }

  if (session) {
    if (onboardingStatus && !onboardingStatus.completed) {
      return <Navigate to="/onboarding" replace />
    }
    const rawFrom = (location.state as { from?: unknown } | null)?.from
    const target = isSafeInternalRedirect(rawFrom) ? rawFrom : '/app'
    return <Navigate to={target} replace />
  }

  return <>{children}</>
}

export function AdminRoute({ children }: { readonly children: ReactNode }) {
  const { session, loading, dataLoading, role } = useAuth()
  const location = useLocation()

  if (loading || (session && dataLoading)) {
    return <WorkspaceSkeleton />
  }

  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (role !== 'admin' && role !== 'owner') {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}

