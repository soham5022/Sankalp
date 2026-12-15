import { HelpCircle, ShieldCheck, Sliders, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'

export function SettingsPage() {
  const { mode, setMode, profile, updateProfile } = usePreviewWorkspace()
  const { showToast } = useToast()
  const [goalMinutes, setGoalMinutes] = useState(String(profile.dailyGoalMinutes))

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    const parsed = Number.parseInt(goalMinutes, 10)
    updateProfile({
      dailyGoalMinutes: Number.isNaN(parsed) || parsed < 15 ? 120 : parsed,
    })
    showToast({
      title: 'Preview preferences updated',
      description: 'Persistent cloud settings sync unlocks in Phase 2.',
      tone: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage study defaults, timezone display, and Phase 1 preview state."
        badge={<Badge tone="cream">Phase 1 Preview</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="md">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Study Preferences
              </h2>
            </div>

            <Select
              label="Primary Timezone"
              value={profile.timezone}
              onChange={() => {}}
              options={[{ value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST, UTC+5:30)' }]}
              disabled
            />

            <Input
              label="Daily Study Target (minutes)"
              type="number"
              min={15}
              max={600}
              value={goalMinutes}
              onChange={(e) => setGoalMinutes(e.target.value)}
            />

            <Button type="submit" variant="primary">
              Apply Preview Preferences
            </Button>
          </form>
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-teal-deep" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Workspace Preview Mode &amp; Accessibility
            </h2>
          </div>

          <p className="text-sm text-text-secondary">
            Toggle between the populated sample workspace and a clean first-day
            empty state. Reduced motion automatically follows your operating
            system setting.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant={mode === 'sample' ? 'primary' : 'outline'}
              onClick={() => setMode('sample')}
            >
              Sample Workspace
            </Button>
            <Button
              variant={mode === 'empty' ? 'teal' : 'outline'}
              onClick={() => setMode('empty')}
            >
              New Learner Empty State
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

export function ProfilePage() {
  const { profile, updateProfile } = usePreviewWorkspace()
  const { showToast } = useToast()
  const [name, setName] = useState(profile.fullName)
  const [focus, setFocus] = useState(profile.preferredFocus)

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    updateProfile({ fullName: name.trim(), preferredFocus: focus.trim() })
    showToast({
      title: 'Profile updated in preview',
      description: 'Account sync via Supabase Auth arrives in Phase 2.',
      tone: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        subtitle="Personalize your greeting and learning focus preferences."
        badge={<Badge tone="teal">Preview Profile</Badge>}
      />

      <Card padding="lg" className="max-w-2xl space-y-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-ink font-display text-2xl font-extrabold text-cream-warm">
            {profile.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-ink">
              {profile.fullName}
            </h2>
            <p className="text-xs text-text-secondary">
              {profile.emailPreview} · {profile.timezone}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Display Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Preferred Study Rhythm"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="primary">
              Save Preview Profile
            </Button>
            <Link
              to="/onboarding"
              className={buttonClassName({ variant: 'outline', size: 'md' })}
            >
              Re-open Onboarding Flow
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}

export function HelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Phase 1 Guide"
        subtitle="Quick overview of what is active in Phase 1 and what unlocks in upcoming phases."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card padding="md" className="space-y-2.5">
          <div className="flex items-center gap-2 text-orange-deep">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-navy-ink">
              What works right now (Phase 1)
            </h2>
          </div>
          <ul className="space-y-1.5 text-sm text-text-secondary">
            <li>• Complete sunrise landing page and responsive dashboard shell</li>
            <li>• Dynamic subject creation, task toggles, notes drafts, and topic views</li>
            <li>• Onboarding flow, authentication UI screens, and empty-state previews</li>
          </ul>
        </Card>

        <Card padding="md" className="space-y-2.5">
          <div className="flex items-center gap-2 text-teal-deep">
            <User className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-navy-ink">
              Planned for Phase 2 &amp; Beyond
            </h2>
          </div>
          <ul className="space-y-1.5 text-sm text-text-secondary">
            <li>• Phase 2: Live Supabase Auth (Google + Email) &amp; RLS database storage</li>
            <li>• Phase 3–5: 140-concept seed database, study planner persistence, quizzes</li>
            <li>• Phase 6–8: Project milestones, admin reporting, production launch</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
