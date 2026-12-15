import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SankalpLogo } from '../../components/brand/SankalpLogo.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'

const GOAL_OPTIONS = [
  'College studies',
  'Placement preparation',
  'Technical skills',
  'Personal development',
  'Custom learning',
] as const

const DURATION_OPTIONS = [
  { minutes: 30, label: '30 mins / day', hint: 'Light steady habit' },
  { minutes: 60, label: '1 hour / day', hint: 'Balanced consistency' },
  { minutes: 120, label: '2 hours / day', hint: 'Focused momentum' },
  { minutes: 180, label: '3 hours / day', hint: 'Intensive exam / build prep' },
] as const

export function OnboardingPage() {
  const { profile, updateProfile, addSubject } = usePreviewWorkspace()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [name, setName] = useState(profile.fullName)
  const [rhythm, setRhythm] = useState(profile.preferredFocus)
  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    'Technical skills',
    'College studies',
  ])
  const [selectedPaths, setSelectedPaths] = useState<string[]>(['dsa', 'sql'])
  const [customSubjectTitle, setCustomSubjectTitle] = useState('')
  const [dailyMinutes, setDailyMinutes] = useState<number>(
    profile.dailyGoalMinutes,
  )

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    )
  }

  const togglePath = (id: string) => {
    setSelectedPaths((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    )
  }

  const finishOnboarding = (skipped = false) => {
    updateProfile({
      fullName: name.trim() || profile.fullName,
      preferredFocus: rhythm.trim() || profile.preferredFocus,
      goals: selectedGoals.length > 0 ? selectedGoals : profile.goals,
      dailyGoalMinutes: dailyMinutes,
    })

    if (!skipped && customSubjectTitle.trim().length >= 2) {
      addSubject({
        title: customSubjectTitle.trim(),
        category: 'Custom',
        description: 'Added during Phase 1 onboarding setup.',
        totalConcepts: 15,
        accent: 'teal',
      })
    }

    showToast({
      title: skipped ? 'Skipped to Workspace Preview' : 'Workspace Personalized (Preview)',
      description:
        'Your preview preferences are active for this session. Live persistence unlocks in Phase 2.',
      tone: 'success',
    })
    navigate('/app')
  }

  return (
    <div className="min-h-screen bg-page-bg px-4 py-8 text-navy-ink sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/">
            <SankalpLogo variant="full" size="sm" />
          </Link>
          <Badge tone="orange">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step {step} of 4 · Onboarding Preview</span>
          </Badge>
        </div>

        <ProgressBar
          value={(step / 4) * 100}
          label="Onboarding progress"
          tone="orange"
        />

        <Card padding="lg" className="space-y-6">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  Personalize your workspace
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Tell Sankalp how to greet you and your preferred study style
                  (timezone defaults to Asia/Kolkata).
                </p>
              </div>
              <Input
                label="What should we call you?"
                placeholder="e.g., Soham"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Preferred study rhythm (optional)"
                placeholder="e.g., Early morning focus + evening revision"
                value={rhythm}
                onChange={(e) => setRhythm(e.target.value)}
              />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  What are you focusing on?
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Select one or more learning goals. You can mix college
                  academics, skills, and custom goals freely.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {GOAL_OPTIONS.map((goal) => {
                  const active = selectedGoals.includes(goal)
                  return (
                    <button
                      key={goal}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleGoal(goal)}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition-colors ${
                        active
                          ? 'border-orange-primary bg-sunrise-50 text-orange-deep'
                          : 'border-border-warm bg-card-bg text-navy-ink hover:bg-cream-warm'
                      }`}
                    >
                      <span>{goal}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          active
                            ? 'border-orange-primary bg-orange-primary text-white'
                            : 'border-border-warm'
                        }`}
                      >
                        {active ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  Choose starter roadmaps or create a custom path
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Select any starter roadmaps or type your own course/subject
                  below—these starter paths are never a limit.
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {STARTER_SUBJECTS.filter((s) => s.isStarterRoadmap).map((subj) => {
                  const active = selectedPaths.includes(subj.id)
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => togglePath(subj.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                        active
                          ? 'border-teal-accent bg-teal-50 text-teal-deep'
                          : 'border-border-warm bg-card-bg text-navy-ink hover:bg-cream-warm'
                      }`}
                    >
                      <span className="truncate">{subj.title}</span>
                      {active ? (
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : null}
                    </button>
                  )
                })}
              </div>

              <Input
                label="Or add a custom subject / semester course (optional)"
                placeholder="e.g., Operating Systems Sem 5, GATE Prep, Microeconomics"
                value={customSubjectTitle}
                onChange={(e) => setCustomSubjectTitle(e.target.value)}
              />
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  Set an optional daily study duration
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Choose a realistic daily pace. Consistency matters more than
                  marathon hours.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {DURATION_OPTIONS.map((opt) => {
                  const active = dailyMinutes === opt.minutes
                  return (
                    <button
                      key={opt.minutes}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDailyMinutes(opt.minutes)}
                      className={`cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-orange-primary bg-sunrise-50'
                          : 'border-border-warm bg-card-bg hover:bg-cream-warm'
                      }`}
                    >
                      <p className="font-display text-base font-extrabold text-navy-ink">
                        {opt.label}
                      </p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {opt.hint}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-5">
            <div className="flex items-center gap-2">
              {step > 1 ? (
                <Button
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  Back
                </Button>
              ) : (
                <Button variant="ghost" onClick={() => finishOnboarding(true)}>
                  Skip Setup
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {step > 1 && step < 4 ? (
                <Button
                  variant="ghost"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                >
                  Skip step
                </Button>
              ) : null}

              {step < 4 ? (
                <Button
                  variant="primary"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => finishOnboarding(false)}
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Open Workspace Preview
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
