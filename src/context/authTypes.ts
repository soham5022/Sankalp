import type { Session, User } from '@supabase/supabase-js'
import { createContext } from 'react'
import type { Database } from '../types/database.types.ts'

export type ProfileRow = Database['public']['Tables']['profiles']['Row']
export type UserPreferencesRow = Database['public']['Tables']['user_preferences']['Row']
export type LearningWorkspaceRow = Database['public']['Tables']['learning_workspaces']['Row']
export type LearningGoalRow = Database['public']['Tables']['user_learning_goals']['Row']
export type OnboardingStatusRow = Database['public']['Tables']['onboarding_status']['Row']
export type AppRole = 'user' | 'admin' | 'owner'

export interface NotificationPrefs {
  readonly daily_reminder: boolean
  readonly revision_alerts: boolean
  readonly weekly_summary: boolean
}

export interface AuthActionResult {
  readonly ok: boolean
  readonly message?: string
  readonly needsEmailVerification?: boolean
  readonly hasSession?: boolean
}

export interface AuthContextValue {
  readonly session: Session | null
  readonly user: User | null
  readonly loading: boolean
  readonly dataLoading: boolean
  readonly connectionError: string | null
  readonly profile: ProfileRow | null
  readonly avatarUrl: string | null
  readonly preferences: UserPreferencesRow | null
  readonly onboardingStatus: OnboardingStatusRow | null
  readonly workspaces: readonly LearningWorkspaceRow[]
  readonly goals: readonly LearningGoalRow[]
  readonly role: AppRole
  readonly signUpWithEmail: (input: {
    readonly fullName: string
    readonly email: string
    readonly password: string
  }) => Promise<AuthActionResult>
  readonly resendVerificationEmail: (email: string) => Promise<AuthActionResult>
  readonly signInWithEmail: (input: {
    readonly email: string
    readonly password: string
  }) => Promise<AuthActionResult>
  readonly signInWithGoogle: () => Promise<AuthActionResult>
  readonly sendPasswordReset: (email: string) => Promise<AuthActionResult>
  readonly updatePassword: (newPassword: string) => Promise<AuthActionResult>
  readonly signOut: () => Promise<void>
  readonly refreshUserData: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
