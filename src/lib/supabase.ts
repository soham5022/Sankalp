import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { appEnv, type AppEnvironment } from '../config/env.ts'
import type { Database } from '../types/database.types.ts'

let cachedClient: SupabaseClient<Database> | null = null

export function createSankalpSupabaseClient(
  env: AppEnvironment = appEnv,
): SupabaseClient<Database> | null {
  if (!env.isSupabaseConfigured) {
    return null
  }

  return createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!cachedClient) {
    cachedClient = createSankalpSupabaseClient()
  }
  return cachedClient
}
