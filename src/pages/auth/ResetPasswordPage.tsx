import { AlertTriangle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { useToast } from '../../hooks/useToast.ts'

export function ResetPasswordPage() {
  const { session, loading, updatePassword } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const linkError = useMemo(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const queryParams = new URLSearchParams(window.location.search)
    return (
      hashParams.get('error_description') ||
      queryParams.get('error_description') ||
      hashParams.get('error') ||
      queryParams.get('error') ||
      ''
    )
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError('')
    setSubmitting(true)
    const res = await updatePassword(password)
    setSubmitting(false)

    if (!res.ok) {
      setError(res.message ?? 'Could not update password. Your link may have expired.')
      return
    }

    setDone(true)
    showToast({
      title: 'Password updated',
      description: 'Your Sankalp password has been changed securely.',
      tone: 'success',
    })
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your Sankalp workspace."
    >
      <Card padding="lg" className="space-y-5">
        {loading ? (
          <p className="py-6 text-center text-sm text-text-secondary">
            Verifying your recovery session...
          </p>
        ) : linkError || (!session && !done) ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Recovery link expired or invalid
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              {linkError ||
                'This password recovery session is missing or has expired. Request a fresh link to reset your password.'}
            </p>
            <Link
              to="/forgot-password"
              className={buttonClassName({ variant: 'primary', fullWidth: true })}
            >
              Request New Recovery Link
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-deep">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Password updated
            </h2>
            <p className="text-sm text-text-secondary">
              You can now continue inside your Sankalp learning workspace.
            </p>
            <Button
              variant="primary"
              fullWidth
              onClick={() => navigate('/app', { replace: true })}
            >
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
              >
                {error}
              </div>
            ) : null}

            <Input
              label="New password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              rightAction={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:text-navy-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Input
              label="Confirm new password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={submitting}
            >
              {submitting ? 'Updating password...' : 'Update Password'}
            </Button>
          </form>
        )}
      </Card>
    </AuthLayout>
  )
}
