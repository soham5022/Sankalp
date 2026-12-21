import {
  Bell,
  Camera,
  HelpCircle,
  KeyRound,
  LogOut,
  ShieldCheck,
  Sliders,
  Trash2,
  User,
} from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Select } from '../../components/ui/Select.tsx'
import type { NotificationPrefs } from '../../context/authTypes.ts'
import { useAuth } from '../../hooks/useAuth.ts'
import { useToast } from '../../hooks/useToast.ts'
import { removeUserAvatar, uploadUserAvatar } from '../../lib/avatarStorage.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'
import type { Json } from '../../types/database.types.ts'

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST, UTC+5:30)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT)' },
] as const

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'bilingual', label: 'Bilingual (English + Hindi)' },
] as const

const THEME_OPTIONS = [
  { value: 'sunrise-cream', label: 'Sunrise Cream (Default)' },
  { value: 'sunrise-warm', label: 'Sunrise Warm' },
  { value: 'high-contrast', label: 'Warm High Contrast' },
] as const

function parseNotificationPrefs(raw: Json | null | undefined): NotificationPrefs {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return {
      daily_reminder:
        typeof raw.daily_reminder === 'boolean' ? raw.daily_reminder : true,
      revision_alerts:
        typeof raw.revision_alerts === 'boolean' ? raw.revision_alerts : true,
      weekly_summary:
        typeof raw.weekly_summary === 'boolean' ? raw.weekly_summary : true,
    }
  }
  return {
    daily_reminder: true,
    revision_alerts: true,
    weekly_summary: true,
  }
}

export function RealSettingsPage() {
  const { user, preferences, refreshUserData, sendPasswordReset } = useAuth()
  const { showToast } = useToast()
  const supabase = getSupabaseClient()

  const [goalMinutesDraft, setGoalMinutes] = useState<string | null>(null)
  const [dailyTopicDraft, setDailyTopicDraft] = useState<string | null>(null)
  const [weeklyMinutesDraft, setWeeklyMinutesDraft] = useState<string | null>(null)
  const [timezoneDraft, setTimezone] = useState<string | null>(null)
  const [languageDraft, setLearningLanguage] = useState<string | null>(null)
  const [themeDraft, setThemePreference] = useState<string | null>(null)
  const [notifDraft, setNotifications] = useState<NotificationPrefs | null>(null)
  const [saving, setSaving] = useState(false)
  const [sendingReset, setSendingReset] = useState(false)

  const goalMinutes =
    goalMinutesDraft ?? String(preferences?.daily_study_goal_minutes ?? 60)
  const dailyTopics =
    dailyTopicDraft ?? String(preferences?.daily_topic_goal ?? 2)
  const weeklyMinutes =
    weeklyMinutesDraft ?? String(preferences?.weekly_study_goal_minutes ?? 420)
  const timezone = timezoneDraft ?? preferences?.timezone ?? 'Asia/Kolkata'
  const learningLanguage =
    languageDraft ?? preferences?.learning_language ?? 'en'
  const themePreference =
    themeDraft ?? preferences?.theme_preference ?? 'sunrise-cream'
  const notifications =
    notifDraft ?? parseNotificationPrefs(preferences?.notification_preferences)

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user) return

    const parsed = Number.parseInt(goalMinutes, 10)
    const clampedGoal =
      Number.isNaN(parsed) || parsed < 10
        ? 10
        : parsed > 720
          ? 720
          : parsed

    const parsedTopics = Number.parseInt(dailyTopics, 10)
    const clampedTopics =
      Number.isNaN(parsedTopics) || parsedTopics < 1
        ? 1
        : parsedTopics > 50
          ? 50
          : parsedTopics

    const parsedWeekly = Number.parseInt(weeklyMinutes, 10)
    const clampedWeekly =
      Number.isNaN(parsedWeekly) || parsedWeekly < 30
        ? 30
        : parsedWeekly > 5040
          ? 5040
          : parsedWeekly

    setSaving(true)
    const { error } = await supabase
      .from('user_preferences')
      .update({
        daily_study_goal_minutes: clampedGoal,
        daily_topic_goal: clampedTopics,
        weekly_study_goal_minutes: clampedWeekly,
        timezone,
        learning_language: learningLanguage,
        theme_preference: themePreference,
        notification_preferences: {
          daily_reminder: notifications.daily_reminder,
          revision_alerts: notifications.revision_alerts,
          weekly_summary: notifications.weekly_summary,
        },
      })
      .eq('user_id', user.id)
    setSaving(false)

    if (error) {
      showToast({
        title: 'Could not save preferences',
        description: error.message,
        tone: 'warning',
      })
      return
    }

    await refreshUserData()
    setGoalMinutes(null)
    setDailyTopicDraft(null)
    setWeeklyMinutesDraft(null)
    setTimezone(null)
    setLearningLanguage(null)
    setThemePreference(null)
    setNotifications(null)
    showToast({
      title: 'Preferences updated',
      description: 'Your study settings are saved to your Sankalp account.',
      tone: 'success',
    })
  }

  const handlePasswordReset = async () => {
    if (!user?.email) return
    setSendingReset(true)
    const res = await sendPasswordReset(user.email)
    setSendingReset(false)
    showToast({
      title: res.ok ? 'Recovery email sent' : 'Could not send recovery email',
      description:
        res.message ?? `Check ${user.email} for your password reset link.`,
      tone: res.ok ? 'success' : 'warning',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your study targets, timezone, language, and notifications in Supabase."
        badge={<Badge tone="teal">Cloud Synced</Badge>}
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

            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="Daily Study Target (min)"
                type="number"
                min={10}
                max={720}
                value={goalMinutes}
                onChange={(e) => setGoalMinutes(e.target.value)}
              />
              <Input
                label="Daily Topic Target"
                type="number"
                min={1}
                max={50}
                value={dailyTopics}
                onChange={(e) => setDailyTopicDraft(e.target.value)}
              />
              <Input
                label="Weekly Target (min)"
                type="number"
                min={30}
                max={5040}
                value={weeklyMinutes}
                onChange={(e) => setWeeklyMinutesDraft(e.target.value)}
              />
            </div>

            <Select
              label="Primary Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              options={TIMEZONE_OPTIONS}
            />

            <Select
              label="Learning Language"
              value={learningLanguage}
              onChange={(e) => setLearningLanguage(e.target.value)}
              options={LANGUAGE_OPTIONS}
            />

            <Select
              label="Theme Preference"
              value={themePreference}
              onChange={(e) => setThemePreference(e.target.value)}
              options={THEME_OPTIONS}
            />

            <div className="space-y-2 rounded-xl border border-border-warm bg-cream-warm/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-navy-ink">
                <Bell className="h-3.5 w-3.5 text-orange-deep" aria-hidden="true" />
                <span>Notification Preferences</span>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-navy-700">
                <input
                  type="checkbox"
                  checked={notifications.daily_reminder}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      daily_reminder: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-orange-primary"
                />
                <span>Daily study reminder</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-navy-700">
                <input
                  type="checkbox"
                  checked={notifications.revision_alerts}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      revision_alerts: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-orange-primary"
                />
                <span>Revision due alerts</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-navy-700">
                <input
                  type="checkbox"
                  checked={notifications.weekly_summary}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      weekly_summary: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-orange-primary"
                />
                <span>Weekly study progress summary</span>
              </label>
            </div>

            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Preferences'}
            </Button>
          </form>
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-teal-deep" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Account Security &amp; Accessibility
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-text-secondary">
            Your workspace preferences and profile records are protected by
            PostgreSQL Row Level Security. Reduced motion automatically follows
            your operating system preference.
          </p>

          <div className="rounded-xl border border-border-warm bg-cream-warm/60 p-4 space-y-2.5">
            <p className="text-xs font-bold text-navy-ink">Password Recovery</p>
            <p className="text-xs text-text-secondary">
              Send a password reset link to{' '}
              <span className="font-semibold text-navy-ink">
                {user?.email ?? 'your account email'}
              </span>
              .
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={sendingReset}
              leftIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void handlePasswordReset()}
            >
              {sendingReset ? 'Sending…' : 'Send Password Reset Email'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

export function RealProfilePage() {
  const {
    user,
    profile,
    avatarUrl,
    workspaces,
    goals,
    role,
    refreshUserData,
    signOut,
  } = useAuth()
  const { showToast } = useToast()
  const supabase = getSupabaseClient()

  const [fullNameDraft, setFullName] = useState<string | null>(null)
  const [savingName, setSavingName] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  const fullName = fullNameDraft ?? profile?.full_name ?? ''

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user) return
    const trimmed = fullName.trim()
    if (!trimmed) {
      showToast({
        title: 'Name required',
        description: 'Please enter your name.',
        tone: 'warning',
      })
      return
    }
    setSavingName(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: trimmed })
      .eq('id', user.id)
    setSavingName(false)

    if (error) {
      showToast({
        title: 'Could not update profile',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    await refreshUserData()
    setFullName(null)
    showToast({
      title: 'Profile updated',
      description: 'Your display name is saved in Supabase.',
      tone: 'success',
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
      title: 'Avatar uploaded',
      description: 'Saved privately inside your personal storage folder.',
      tone: 'success',
    })
  }

  const handleAvatarRemove = async () => {
    if (!user || !profile?.avatar_path) return
    setUploadingAvatar(true)
    const res = await removeUserAvatar(user.id, profile.avatar_path)
    setUploadingAvatar(false)
    if (!res.ok) {
      showToast({
        title: 'Could not remove avatar',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    await refreshUserData()
    showToast({
      title: 'Profile picture removed',
      tone: 'info',
    })
  }

  const initials = (profile?.full_name || user?.email || 'S')
    .trim()
    .charAt(0)
    .toUpperCase()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        subtitle="Your authenticated Sankalp identity, private avatar, and workspace summary."
        badge={<Badge tone="teal">Role: {role}</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card padding="md" className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile?.full_name ?? 'User avatar'}
                className="h-16 w-16 rounded-2xl border border-border-warm object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-primary to-orange-deep font-display text-2xl font-extrabold text-white">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold text-navy-ink">
                {profile?.full_name || 'Learner'}
              </p>
              <p className="truncate text-sm text-text-secondary">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label
              className={`${buttonClassName({ variant: 'outline', size: 'sm' })} cursor-pointer`}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>
                {uploadingAvatar ? 'Uploading…' : 'Upload Picture'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleAvatarUpload(e)}
                disabled={uploadingAvatar}
                className="sr-only"
              />
            </label>

            {profile?.avatar_path ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                onClick={() => void handleAvatarRemove()}
                disabled={uploadingAvatar}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <p className="text-xs text-text-muted">
            JPEG, PNG, or WebP up to 2 MB. Stored privately in per-user
            Supabase Storage.
          </p>

          <form onSubmit={handleSaveName} className="space-y-4 border-t border-border-warm pt-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
              required
            />
            <Button type="submit" variant="primary" disabled={savingName}>
              {savingName ? 'Saving…' : 'Save Profile Name'}
            </Button>
          </form>
        </Card>

        <Card padding="md" className="flex flex-col justify-between space-y-5 lg:col-span-5">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Account Summary
            </h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-cream-warm p-3.5">
                <p className="text-xs text-text-secondary">Workspaces</p>
                <p className="font-display text-xl font-extrabold text-navy-ink">
                  {workspaces.length}
                </p>
              </div>
              <div className="rounded-xl bg-cream-warm p-3.5">
                <p className="text-xs text-text-secondary">Learning Goals</p>
                <p className="font-display text-xl font-extrabold text-navy-ink">
                  {goals.length}
                </p>
              </div>
            </div>
            <p className="text-xs text-text-secondary">
              Server Role: <span className="font-semibold text-navy-ink">{role}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 border-t border-border-warm pt-4">
            <Link
              to="/app/settings"
              className={buttonClassName({ variant: 'outline', size: 'sm' })}
            >
              Preferences
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void signOut()}
            >
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

export function RealHelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Roadmap"
        subtitle="What is active in your Sankalp account right now, and upcoming phases."
        badge={<Badge tone="orange">Phase 4 Active</Badge>}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Active in Phases 2–4
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-navy-700">
            <li>• Dynamic hierarchy: Workspace → Learning Path → Subject → Module → Topic</li>
            <li>• Study Timer (Pomodoro 25/5 &amp; 50/10, Stopwatch, Custom Focus) with refresh recovery</li>
            <li>• Smart Study Planner, Timezone Calendar, Exam Countdowns &amp; Academic Submissions</li>
            <li>• Daily/Weekly Study Targets, Local-Date Streaks, Confidence Ratings &amp; Continue Learning</li>
            <li>• Supabase Auth, RLS workspace isolation, Avatar Storage &amp; Settings sync</li>
          </ul>
          <div className="pt-2">
            <Link
              to="/demo"
              className={buttonClassName({ variant: 'outline', size: 'sm' })}
            >
              Open Interactive Sample Demo
            </Link>
          </div>
        </Card>

        <Card padding="md" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy-ink">
            Upcoming Roadmap Phases
          </h2>
          <ul className="space-y-2 text-sm text-text-secondary">
            <li>• Phase 5: Practice sets, notes, resources &amp; spaced revision</li>
            <li>• Phase 5: Practice sets, notes, resources &amp; spaced revision</li>
            <li>• Phase 6: Projects milestone tracker &amp; personal analytics</li>
            <li>• Phase 7: Protected owner admin dashboard &amp; Excel/CSV export</li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold text-orange-deep">
            <Link to="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:underline">
              Terms of Use
            </Link>
            <Link to="/status" className="hover:underline">
              System Status
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
