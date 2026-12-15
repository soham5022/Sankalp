import { CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { useToast } from '../../hooks/useToast.ts'

interface SignupErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
  agreed?: string
}

function getPasswordStrength(password: string): {
  readonly label: string
  readonly score: number
  readonly barClass: string
  readonly textClass: string
} {
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (!password) {
    return {
      label: '',
      score: 0,
      barClass: 'bg-cream-300',
      textClass: 'text-text-muted',
    }
  }
  if (score <= 1) {
    return {
      label: 'Weak',
      score: 1,
      barClass: 'bg-rose-500',
      textClass: 'text-rose-600',
    }
  }
  if (score === 2) {
    return {
      label: 'Fair',
      score: 2,
      barClass: 'bg-amber-500',
      textClass: 'text-amber-700',
    }
  }
  if (score === 3) {
    return {
      label: 'Good',
      score: 3,
      barClass: 'bg-teal-accent',
      textClass: 'text-teal-deep',
    }
  }
  return {
    label: 'Strong',
    score: 4,
    barClass: 'bg-success-green',
    textClass: 'text-success-green',
  }
}

export function SignupPage() {
  const { signUpWithEmail, signInWithGoogle, resendVerificationEmail } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('')
  const [authError, setAuthError] = useState('')
  const [errors, setErrors] = useState<SignupErrors>({})

  const strength = getPasswordStrength(password)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: SignupErrors = {}

    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.'
    }
    if (!email.trim().includes('@')) {
      next.email = 'Please enter a valid email address.'
    }
    if (password.length < 8) {
      next.password = 'Use at least 8 characters.'
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    if (!agreed) {
      next.agreed = 'Please acknowledge the Terms and Privacy Policy.'
    }

    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }

    setErrors({})
    setAuthError('')
    setSubmitting(true)

    const result = await signUpWithEmail({ fullName, email, password })
    setSubmitting(false)

    if (!result.ok) {
      setAuthError(result.message ?? 'Could not create your account.')
      return
    }

    if (result.needsEmailVerification) {
      setPendingVerificationEmail(email.trim())
      return
    }

    showToast({
      title: 'Account created',
      description: 'Let’s finish setting up your personal workspace.',
      tone: 'success',
    })
    navigate('/onboarding', { replace: true })
  }

  const handleGoogleSignUp = async () => {
    setAuthError('')
    const result = await signInWithGoogle()
    if (!result.ok) {
      setAuthError(result.message ?? 'Google signup is unavailable right now.')
    }
  }

  const handleResend = async () => {
    if (!pendingVerificationEmail) return
    setResending(true)
    const res = await resendVerificationEmail(pendingVerificationEmail)
    setResending(false)
    showToast({
      title: res.ok ? 'Verification email resent' : 'Resend failed',
      description: res.message,
      tone: res.ok ? 'success' : 'warning',
    })
  }

  if (pendingVerificationEmail) {
    return (
      <AuthLayout
        title="Verify your email address"
        subtitle="One quick confirmation step before entering your workspace."
      >
        <Card padding="lg" className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-deep">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-navy-ink">
            Check your inbox
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary">
            We sent a confirmation link to{' '}
            <strong className="text-navy-ink">{pendingVerificationEmail}</strong>.
            Open the link in that email to activate your account and continue to
            onboarding.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              variant="outline"
              fullWidth
              disabled={resending}
              onClick={handleResend}
            >
              {resending ? 'Sending...' : 'Resend Confirmation Email'}
            </Button>
            <Link
              to="/login"
              className="text-xs font-bold text-orange-deep hover:underline"
            >
              Return to Login
            </Link>
          </div>
        </Card>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your Sankalp account"
      subtitle="Start organizing subjects, roadmaps, and daily study progress."
    >
      <Card padding="lg" className="space-y-5">
        {authError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-800"
          >
            {authError}
          </div>
        ) : null}

        <Button
          variant="outline"
          fullWidth
          leftIcon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
          }
          onClick={handleGoogleSignUp}
        >
          Sign up with Google
        </Button>

        <div className="relative flex items-center py-1">
          <div className="w-full border-t border-border-warm" />
          <span className="shrink-0 bg-card-bg px-3 text-xs font-medium text-text-muted">
            or sign up with email
          </span>
          <div className="w-full border-t border-border-warm" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value)
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }))
            }}
            error={errors.fullName}
            required
          />

          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
            }}
            error={errors.email}
            required
          />

          <div className="space-y-2">
            <Input
              label="Password"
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
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
              }}
              error={errors.password}
              required
            />

            {password ? (
              <div className="space-y-1">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        step <= strength.score ? strength.barClass : 'bg-cream-300'
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-[11px] font-semibold ${strength.textClass}`}>
                  Password strength: {strength.label}
                </p>
              </div>
            ) : null}
          </div>

          <Input
            label="Confirm password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter password"
            leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (errors.confirmPassword) {
                setErrors((p) => ({ ...p, confirmPassword: undefined }))
              }
            }}
            error={errors.confirmPassword}
            required
          />

          <div className="space-y-1">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-navy-700">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked)
                  if (errors.agreed) setErrors((p) => ({ ...p, agreed: undefined }))
                }}
                className="mt-0.5 h-4 w-4 rounded border-border-warm accent-orange-primary"
              />
              <span>
                I accept the{' '}
                <Link to="/terms" className="font-semibold text-orange-deep underline">
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-orange-deep underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.agreed ? (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {errors.agreed}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <div className="border-t border-border-warm pt-4 text-center text-xs text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-orange-deep hover:underline">
            Sign in
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}
