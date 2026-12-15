import type { Session, User } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getSupabaseClient } from '../lib/supabase.ts'
import {
  AuthContext,
  type AppRole,
  type AuthActionResult,
  type LearningGoalRow,
  type LearningWorkspaceRow,
  type OnboardingStatusRow,
  type ProfileRow,
  type UserPreferencesRow,
} from './authTypes.ts'

function normalizeRole(value: unknown): AppRole {
  if (value === 'owner' || value === 'admin') return value
  return 'user'
}

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), [])

  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(Boolean(supabase))
  const [dataLoading, setDataLoading] = useState<boolean>(false)
  const [connectionError, setConnectionError] = useState<string | null>(
    supabase ? null : 'Supabase client configuration is missing or invalid.',
  )

  const [profile, setProfile] = useState<ProfileRow | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [preferences, setPreferences] = useState<UserPreferencesRow | null>(null)
  const [onboardingStatus, setOnboardingStatus] =
    useState<OnboardingStatusRow | null>(null)
  const [workspaces, setWorkspaces] = useState<readonly LearningWorkspaceRow[]>([])
  const [goals, setGoals] = useState<readonly LearningGoalRow[]>([])
  const [role, setRole] = useState<AppRole>('user')

  const activeUserIdRef = useRef<string | null>(null)

  const clearUserData = useCallback(() => {
    activeUserIdRef.current = null
    setProfile(null)
    setAvatarUrl(null)
    setPreferences(null)
    setOnboardingStatus(null)
    setWorkspaces([])
    setGoals([])
    setRole('user')
  }, [])

  const loadUserData = useCallback(
    async (targetUser: User | null) => {
      if (!supabase || !targetUser) {
        clearUserData()
        return
      }

      const targetId = targetUser.id
      activeUserIdRef.current = targetId
      setDataLoading(true)

      try {
        const [
          profileRes,
          prefRes,
          onboardingRes,
          wsRes,
          goalsRes,
          roleRes,
        ] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', targetId).maybeSingle(),
          supabase
            .from('user_preferences')
            .select('*')
            .eq('user_id', targetId)
            .maybeSingle(),
          supabase
            .from('onboarding_status')
            .select('*')
            .eq('user_id', targetId)
            .maybeSingle(),
          supabase
            .from('learning_workspaces')
            .select('*')
            .eq('owner_id', targetId)
            .order('is_default', { ascending: false })
            .order('created_at', { ascending: true }),
          supabase
            .from('user_learning_goals')
            .select('*')
            .eq('user_id', targetId)
            .order('created_at', { ascending: false }),
          supabase.rpc('current_user_role'),
        ])

        if (activeUserIdRef.current !== targetId) return

        setProfile(profileRes.data ?? null)
        setPreferences(prefRes.data ?? null)
        setOnboardingStatus(onboardingRes.data ?? null)
        setWorkspaces(wsRes.data ?? [])
        setGoals(goalsRes.data ?? [])
        setRole(normalizeRole(roleRes.data))

        const avatarPath = profileRes.data?.avatar_path
        if (avatarPath) {
          const { data: signed } = await supabase.storage
            .from('avatars')
            .createSignedUrl(avatarPath, 3600)
          if (activeUserIdRef.current === targetId) {
            setAvatarUrl(signed?.signedUrl ?? null)
          }
        } else {
          setAvatarUrl(null)
        }
      } catch (err) {
        setConnectionError(
          err instanceof Error
            ? err.message
            : 'Unable to sync your workspace with Supabase.',
        )
      } finally {
        if (activeUserIdRef.current === targetId) {
          setDataLoading(false)
        }
      }
    },
    [clearUserData, supabase],
  )

  useEffect(() => {
    if (!supabase) {
      return
    }

    let mounted = true

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!mounted) return
        if (error) {
          setConnectionError(error.message)
        }
        const currentSession = data.session ?? null
        setSession(currentSession)
        setUser(currentSession?.user ?? null)
        await loadUserData(currentSession?.user ?? null)
        if (mounted) {
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!mounted) return
        setConnectionError(
          err instanceof Error ? err.message : 'Unable to reach authentication service.',
        )
        setLoading(false)
      })

    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, nextSession) => {
        if (!mounted) return
        const nextUser = nextSession?.user ?? null
        const prevUserId = activeUserIdRef.current

        setSession(nextSession)
        setUser(nextUser)

        if (!nextUser) {
          clearUserData()
          setLoading(false)
          return
        }

        if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || prevUserId !== nextUser.id) {
          await loadUserData(nextUser)
        }
        setLoading(false)
      },
    )

    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [clearUserData, loadUserData, supabase])

  const refreshUserData = useCallback(async () => {
    await loadUserData(user)
  }, [loadUserData, user])

  const signUpWithEmail = useCallback(
    async ({
      fullName,
      email,
      password,
    }: {
      readonly fullName: string
      readonly email: string
      readonly password: string
    }): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, message: 'Supabase is not configured.' }
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        return { ok: false, message: error.message }
      }

      const hasSession = Boolean(data.session)
      return {
        ok: true,
        hasSession,
        needsEmailVerification: !hasSession,
      }
    },
    [supabase],
  )

  const resendVerificationEmail = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, message: 'Supabase is not configured.' }
      }
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) {
        return { ok: false, message: error.message }
      }
      return {
        ok: true,
        message: 'Confirmation email sent. Check your inbox and spam folder.',
      }
    },
    [supabase],
  )

  const signInWithEmail = useCallback(
    async ({
      email,
      password,
    }: {
      readonly email: string
      readonly password: string
    }): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, message: 'Supabase is not configured.' }
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        const lower = error.message.toLowerCase()
        if (lower.includes('email not confirmed')) {
          return {
            ok: false,
            needsEmailVerification: true,
            message:
              'Please verify your email address before signing in. You can resend the confirmation email below.',
          }
        }
        return { ok: false, message: error.message }
      }

      if (data.user) {
        await loadUserData(data.user)
      }

      return { ok: true, hasSession: Boolean(data.session) }
    },
    [loadUserData, supabase],
  )

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, message: 'Supabase is not configured.' }
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    })

    if (error) {
      return {
        ok: false,
        message:
          error.message.toLowerCase().includes('provider') ||
          error.message.toLowerCase().includes('not enabled')
            ? 'Google Sign-In is configured in the frontend, but the Google OAuth provider credentials have not been enabled in Supabase yet.'
            : error.message,
      }
    }

    return { ok: true }
  }, [supabase])

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, message: 'Supabase is not configured.' }
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) {
        return { ok: false, message: error.message }
      }
      return {
        ok: true,
        message: 'If an account matches that email, a password recovery link has been sent.',
      }
    },
    [supabase],
  )

  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, message: 'Supabase is not configured.' }
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        return { ok: false, message: error.message }
      }
      return { ok: true, message: 'Your password has been updated.' }
    },
    [supabase],
  )

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    clearUserData()
    setSession(null)
    setUser(null)
  }, [clearUserData, supabase])

  const value = useMemo(
    () => ({
      session,
      user,
      loading,
      dataLoading,
      connectionError,
      profile,
      avatarUrl,
      preferences,
      onboardingStatus,
      workspaces,
      goals,
      role,
      signUpWithEmail,
      resendVerificationEmail,
      signInWithEmail,
      signInWithGoogle,
      sendPasswordReset,
      updatePassword,
      signOut,
      refreshUserData,
    }),
    [
      session,
      user,
      loading,
      dataLoading,
      connectionError,
      profile,
      avatarUrl,
      preferences,
      onboardingStatus,
      workspaces,
      goals,
      role,
      signUpWithEmail,
      resendVerificationEmail,
      signInWithEmail,
      signInWithGoogle,
      sendPasswordReset,
      updatePassword,
      signOut,
      refreshUserData,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

