import { AlertTriangle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'

export function AuthCallbackPage() {
  const { session, loading, dataLoading, onboardingStatus, refreshUserData } =
    useAuth()
  const navigate = useNavigate()

  const { urlError, code } = useMemo(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    return {
      urlError:
        queryParams.get('error_description') ||
        hashParams.get('error_description') ||
        queryParams.get('error') ||
        hashParams.get('error') ||
        '',
      code: queryParams.get('code') || '',
    }
  }, [])

  const supabase = getSupabaseClient()
  const [exchangeError, setExchangeError] = useState('')
  const [exchanged, setExchanged] = useState(!code || !supabase || Boolean(urlError))
  const handledCodeRef = useRef<string | null>(null)

  const callbackError = urlError || exchangeError

  useEffect(() => {
    if (urlError || !code || !supabase || handledCodeRef.current === code) {
      return
    }
    handledCodeRef.current = code

    let active = true
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return
        if (data.session) {
          await refreshUserData()
          if (active) setExchanged(true)
          return
        }
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!active) return
        if (error) {
          setExchangeError(error.message)
          return
        }
        await refreshUserData()
        if (active) setExchanged(true)
      })
      .catch((e) => {
        if (!active) return
        setExchangeError(
          e instanceof Error ? e.message : 'Unable to complete sign-in callback.',
        )
      })

    return () => {
      active = false
    }
  }, [code, refreshUserData, supabase, urlError])

  useEffect(() => {
    if (callbackError || !exchanged || loading || dataLoading) return
    if (session) {
      const target =
        onboardingStatus && !onboardingStatus.completed ? '/onboarding' : '/app'
      navigate(target, { replace: true })
    }
  }, [callbackError, dataLoading, exchanged, loading, navigate, onboardingStatus, session])

  return (
    <AuthLayout
      title="Signing you in"
      subtitle="Finalizing your authenticated Sankalp session."
    >
      <Card padding="lg" className="space-y-4 text-center">
        {callbackError ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Authentication could not complete
            </h2>
            <p className="text-sm text-text-secondary">{callbackError}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/login"
                className={buttonClassName({ variant: 'primary' })}
              >
                Back to Login
              </Link>
              <Link
                to="/signup"
                className={buttonClassName({ variant: 'outline' })}
              >
                Create Account
              </Link>
            </div>
          </>
        ) : (
          <div className="space-y-3 py-6">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-3 border-orange-primary border-t-transparent" />
            <p className="text-sm font-semibold text-navy-ink">
              Verifying credentials &amp; loading your workspace...
            </p>
            {!loading && exchanged && !session ? (
              <p className="pt-2 text-xs text-text-secondary">
                No active session found.{' '}
                <Link to="/login" className="font-bold text-orange-deep underline">
                  Go to login
                </Link>
              </p>
            ) : null}
          </div>
        )}
      </Card>
    </AuthLayout>
  )
}

