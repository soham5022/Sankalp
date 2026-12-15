import { ArrowLeft, ArrowRight, Camera, Check, Sparkles } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { SankalpLogo } from '../../components/brand/SankalpLogo.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { useToast } from '../../hooks/useToast.ts'
import { uploadUserAvatar } from '../../lib/avatarStorage.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'

const PURPOSE_OPTIONS = [
  'College studies',
  'Placement preparation',
  'Technical skills',
  'Competitive examinations',
  'Personal development',
] as const

const WORKSPACE_TYPES = [
  { value: 'personal', label: 'Personal Learning' },
  { value: 'college', label: 'College / Semester Studies' },
  { value: 'exam', label: 'Competitive Examination Prep' },
  { value: 'skills', label: 'Technical Skills' },
  { value: 'custom', label: 'Custom Path' },
] as const

const DURATION_OPTIONS = [
  { minutes: 30, label: '30 mins / day', hint: 'Light steady habit' },
  { minutes: 60, label: '1 hour / day', hint: 'Balanced consistency' },
  { minutes: 120, label: '2 hours / day', hint: 'Focused momentum' },
  { minutes: 180, label: '3 hours / day', hint: 'Intensive exam / build prep' },
] as const

export function OnboardingPage() {
  const {
    user,
    profile,
    avatarUrl,
    preferences,
    onboardingStatus,
    refreshUserData,
    signOut,
  } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const supabase = getSupabaseClient()

  const [stepOverride, setStep] = useState<number | null>(null)
  const [fullNameDraft, setFullName] = useState<string | null>(null)
  const [purposesDraft, setSelectedPurposes] = useState<string[] | null>(null)
  const [workspaceName, setWorkspaceName] = useState<string>('My Learning Workspace')
  const [workspaceType, setWorkspaceType] = useState<string>('personal')
  const [dailyMinutesDraft, setDailyMinutes] = useState<number | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [saving, setSaving] = useState(false)

  const step = stepOverride ?? onboardingStatus?.current_step ?? 1
  const fullName = fullNameDraft ?? profile?.full_name ?? ''
  const selectedPurposes =
    purposesDraft ??
    (onboardingStatus?.selected_purposes?.length
      ? onboardingStatus.selected_purposes
      : ['Technical skills'])
  const dailyMinutes =
    dailyMinutesDraft ?? preferences?.daily_study_goal_minutes ?? 60

  if (onboardingStatus?.completed) {
    return <Navigate to="/app" replace />
  }

  const persistProgress = async (nextStep: number, purposes: string[]) => {
    if (!supabase || !user) return
    await supabase
      .from('onboarding_status')
      .update({
        current_step: nextStep,
        selected_purposes: purposes,
      })
      .eq('user_id', user.id)
  }

  const togglePurpose = (purpose: string) => {
    setSelectedPurposes((prev) => {
      const base =
        prev ??
        (onboardingStatus?.selected_purposes?.length
          ? onboardingStatus.selected_purposes
          : ['Technical skills'])
      return base.includes(purpose)
        ? base.filter((item) => item !== purpose)
        : [...base, purpose]
    })
  }

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploadingAvatar(true)
    const res = await uploadUserAvatar(user.id, file)
    setUploadingAvatar(false)

    if (!res.ok) {
      showToast({
        title: 'Avatar upload failed',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    await refreshUserData()
    showToast({
      title: 'Profile picture saved',
      description: 'Stored privately in your Sankalp account.',
      tone: 'success',
    })
  }

  const goToStep = async (nextStep: number) => {
    setStep(nextStep)
    await persistProgress(nextStep, selectedPurposes)
  }

  const handleComplete = async (skipped = false) => {
    if (!supabase || !user) return
    setSaving(true)

    const { error } = await supabase.rpc('complete_onboarding', {
      p_full_name: fullName.trim() || undefined,
      p_purposes: skipped ? [] : selectedPurposes,
      p_workspace_name: workspaceName.trim() || 'My Learning Workspace',
      p_workspace_type: workspaceType,
      p_daily_goal_minutes: skipped ? undefined : dailyMinutes,
    })

    if (error) {
      setSaving(false)
      showToast({
        title: 'Could not save onboarding',
        description: error.message,
        tone: 'warning',
      })
      return
    }

    await refreshUserData()
    setSaving(false)
    showToast({
      title: skipped ? 'Workspace initialized' : 'Welcome to Sankalp',
      description: 'Your personal workspace is saved and ready.',
      tone: 'success',
    })
    navigate('/app', { replace: true })
  }

  return (
    <div className="min-h-screen bg-page-bg px-4 py-8 text-navy-ink sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/">
            <SankalpLogo variant="full" size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <Badge tone="orange">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Step {step} of 4</span>
            </Badge>
            <Button variant="ghost" size="sm" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>

        <ProgressBar
          value={(step / 4) * 100}
          label="Onboarding progress"
          tone="orange"
        />

        <Card padding="lg" className="space-y-6">
          {step === 1 ? (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  Tell us your name
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Personalize your Sankalp greeting and optionally add a private
                  profile picture.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border-warm bg-navy-ink font-display text-xl font-extrabold text-cream-warm">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile avatar"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (fullName || 'S').charAt(0).toUpperCase()
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-warm bg-card-bg px-4 py-2 text-xs font-semibold text-navy-ink hover:border-orange-primary/40">
                  <Camera className="h-4 w-4 text-orange-deep" aria-hidden="true" />
                  <span>
                    {uploadingAvatar
                      ? 'Uploading...'
                      : 'Upload profile picture (optional)'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="sr-only"
                  />
                </label>
              </div>

              <Input
                label="Full name"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  Choose your learning purpose
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Pick one or more areas you want to organize in Sankalp.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {PURPOSE_OPTIONS.map((purpose) => {
                  const active = selectedPurposes.includes(purpose)
                  return (
                    <button
                      key={purpose}
                      type="button"
                      aria-pressed={active}
                      onClick={() => togglePurpose(purpose)}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition-colors ${active
                        ? 'border-orange-primary bg-sunrise-50 text-orange-deep'
                        : 'border-border-warm bg-card-bg text-navy-ink hover:bg-cream-warm'
                        }`}
                    >
                      <span>{purpose}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${active
                          ? 'border-orange-primary bg-orange-primary text-white'
                          : 'border-border-warm'
                          }`}
                      >
                        {active ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : null}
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
                  Create your learning workspace
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Name your default workspace—you can create unlimited additional
                  workspaces and custom subjects later.
                </p>
              </div>

              <Input
                label="Workspace name"
                placeholder="e.g., B.Tech Semester 5, Placement Prep, Personal Study"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
              />

              <Select
                label="Primary focus"
                value={workspaceType}
                onChange={(e) => setWorkspaceType(e.target.value)}
                options={WORKSPACE_TYPES}
              />
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-ink">
                  Set an optional daily study goal
                </h1>
                <p className="mt-1 text-sm text-text-secondary">
                  Choose a comfortable daily target in {preferences?.timezone ?? 'Asia/Kolkata'}.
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
                      className={`cursor-pointer rounded-2xl border p-4 text-left transition-colors ${active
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-5">
            <div className="flex items-center gap-2">
              {step > 1 ? (
                <Button
                  variant="outline"
                  onClick={() => void goToStep(step - 1)}
                  leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  Back
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  disabled={saving}
                  onClick={() => void handleComplete(true)}
                >
                  Skip Setup
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {step > 1 && step < 4 ? (
                <Button
                  variant="ghost"
                  onClick={() => void goToStep(step + 1)}
                >
                  Skip step
                </Button>
              ) : null}

              {step < 4 ? (
                <Button
                  variant="primary"
                  onClick={() => void goToStep(step + 1)}
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  variant="primary"
                  disabled={saving}
                  onClick={() => void handleComplete(false)}
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  {saving ? 'Saving workspace...' : 'Complete Setup'}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
