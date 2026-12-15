import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { useToast } from '../../hooks/useToast.ts'

export function LoginPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim().includes('@')) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    showToast({
      title: 'Live login connects in Phase 2',
      description:
        'Opening the interactive Phase 1 dashboard preview without storing credentials.',
      tone: 'info',
    })
    navigate('/app')
  }

  return (
    <AuthLayout
      title="Welcome back to Sankalp"
      subtitle="Sign in to continue your study streak and daily plan."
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
          onClick={() =>
            showToast({
              title: 'Google OAuth arrives in Phase 2',
              description:
                'Supabase Auth Google sign-in will connect in Phase 2. Use Dashboard Preview below to explore the app now.',
              tone: 'info',
            })
          }
        >
          Sign in with Google (Phase 2)
        </Button>

        <div className="relative flex items-center py-1">
          <div className="w-full border-t border-border-warm" />
          <span className="shrink-0 bg-card-bg px-3 text-xs font-medium text-text-muted">
            or continue with email
          </span>
          <div className="w-full border-t border-border-warm" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
            }}
            error={errors.email}
            required
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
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
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }))
              }
            }}
            error={errors.password}
            required
          />

          <div className="flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-navy-700">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-border-warm accent-orange-primary"
              />
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="font-semibold text-orange-deep hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Continue to Preview Workspace
          </Button>
        </form>

        <div className="border-t border-border-warm pt-4 text-center text-xs text-text-secondary">
          New to Sankalp?{' '}
          <Link to="/signup" className="font-bold text-orange-deep hover:underline">
            Create an account
          </Link>
        </div>
      </Card>

      <div className="text-center">
        <Link
          to="/app"
          className={buttonClassName({ variant: 'ghost', size: 'sm' })}
        >
          <span>Skip directly to Interactive Dashboard Preview</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </AuthLayout>
  )
}
