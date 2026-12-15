export interface AppEnvironment {
  readonly supabaseUrl: string
  readonly supabasePublishableKey: string
  readonly isSupabaseConfigured: boolean
  readonly appTimezone: string
}

function readEnvString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function getAppEnvironment(
  source: Record<string, unknown> = import.meta.env,
): AppEnvironment {
  const supabaseUrl = readEnvString(source.VITE_SUPABASE_URL)
  const supabasePublishableKey = readEnvString(
    source.VITE_SUPABASE_PUBLISHABLE_KEY,
  )

  const hasValidUrl =
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('your-project-ref')
  const hasValidKey =
    supabasePublishableKey.length > 0 &&
    !supabasePublishableKey.includes('your_publishable_key')

  return {
    supabaseUrl,
    supabasePublishableKey,
    isSupabaseConfigured: hasValidUrl && hasValidKey,
    appTimezone: 'Asia/Kolkata',
  }
}

export const appEnv: AppEnvironment = getAppEnvironment()
