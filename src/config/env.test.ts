import { describe, expect, it } from 'vitest'
import { getAppEnvironment } from './env.ts'

describe('getAppEnvironment', () => {
  it('marks valid public Supabase env values as configured', () => {
    const env = getAppEnvironment({
      VITE_SUPABASE_URL: 'https://example-ref.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo_key',
    })

    expect(env.isSupabaseConfigured).toBe(true)
    expect(env.supabaseUrl).toBe('https://example-ref.supabase.co')
    expect(env.appTimezone).toBe('Asia/Kolkata')
  })

  it('rejects placeholder env values', () => {
    const env = getAppEnvironment({
      VITE_SUPABASE_URL: 'https://your-project-ref.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_your_publishable_key',
    })

    expect(env.isSupabaseConfigured).toBe(false)
  })

  it('handles missing env values safely', () => {
    const env = getAppEnvironment({})

    expect(env.isSupabaseConfigured).toBe(false)
    expect(env.supabaseUrl).toBe('')
    expect(env.supabasePublishableKey).toBe('')
  })
})
