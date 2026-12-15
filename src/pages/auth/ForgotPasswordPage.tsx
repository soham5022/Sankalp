import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim().includes('@')) {
      setError('Enter the email address associated with your account.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address to preview recovery instructions."
    >
      <Card padding="lg" className="space-y-5">
        {submitted ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-deep">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Recovery UI Preview Confirmed
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              In Phase 2, Supabase Auth will email a secure password reset link
              to <strong className="text-navy-ink">{email}</strong>. No email
              was sent during this Phase 1 UI preview.
            </p>
            <Button variant="outline" fullWidth onClick={() => setSubmitted(false)}>
              Try Another Email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-sm leading-relaxed text-text-secondary">
              Provide the email address linked to your Sankalp workspace. When
              authentication goes live in Phase 2, a recovery link will be
              dispatched automatically.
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

            <Button type="submit" variant="primary" size="lg" fullWidth>
              Send Reset Instructions (Preview)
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
