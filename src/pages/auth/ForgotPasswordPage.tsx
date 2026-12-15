import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { useAuth } from '../../hooks/useAuth.ts'

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim().includes('@')) {
      setError('Enter the email address associated with your account.')
      return
    }
    setError('')
    setSubmitting(true)
    const res = await sendPasswordReset(email)
    setSubmitting(false)

    if (!res.ok) {
      setError(res.message ?? 'Unable to send recovery email.')
      return
    }
    setSubmitted(true)
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address to receive a secure password recovery link."
    >
      <Card padding="lg" className="space-y-5">
        {submitted ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-deep">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Recovery email requested
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              If an account exists for{' '}
              <strong className="text-navy-ink">{email}</strong>, a recovery
              link has been sent. Open that link to set a new password.
            </p>
            <Button variant="outline" fullWidth onClick={() => setSubmitted(false)}>
              Use a different email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-sm leading-relaxed text-text-secondary">
              Enter the email linked to your Sankalp account and we will send
              password reset instructions.
            </p>

            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              error={error}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={submitting}
            >
              {submitting ? 'Sending link...' : 'Send Recovery Link'}
            </Button>
          </form>
        )}

        <div className="border-t border-border-warm pt-4 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-deep hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to login</span>
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}
