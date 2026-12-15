import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'

interface SignupErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
  agreed?: string
}

export function SignupPage() {
  const { updateProfile } = usePreviewWorkspace()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<SignupErrors>({})

  const handleSubmit = (e: FormEvent) => {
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
      next.agreed = 'Please acknowledge the Terms and Privacy notice.'
    }

    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }

    updateProfile({ fullName: fullName.trim().split(/\s+/)[0] || fullName.trim() })
    showToast({
      title: 'Proceeding to Onboarding Preview',
      description:
        'Live account registration activates in Phase 2. Customize your preview goals next.',
      tone: 'success',
    })
    navigate('/onboarding')
  }

  return (
    <AuthLayout
      title="Create your Sankalp account"
      subtitle="Start organizing subjects, roadmaps, and daily study progress."
    >
      <Card padding="lg" className="space-y-5">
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
          onClick={() => {
            showToast({
              title: 'Google signup unlocks in Phase 2',
              description:
                'Launching the 4-step Onboarding UI preview so you can explore setup now.',
              tone: 'info',
            })
            navigate('/onboarding')
          }}
        >
          Sign up with Google (Phase 2)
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
                I acknowledge the{' '}
                <Link to="/terms" className="font-semibold text-orange-deep underline">
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-orange-deep underline">
                  Privacy Policy
                </Link>{' '}
                placeholders.
              </span>
            </label>
            {errors.agreed ? (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {errors.agreed}
              </p>
            ) : null}
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Continue to Onboarding Preview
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
