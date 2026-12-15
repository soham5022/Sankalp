import { describe, expect, it } from 'vitest'
import { createSankalpSupabaseClient } from './supabase.ts'

describe('createSankalpSupabaseClient', () => {
  it('returns null when Supabase env is not configured', () => {
    const client = createSankalpSupabaseClient({
      supabaseUrl: '',
      supabasePublishableKey: '',
      isSupabaseConfigured: false,
      appTimezone: 'Asia/Kolkata',
    })

    expect(client).toBeNull()
  })

  it('creates a client when valid public Supabase config is supplied', () => {
    const client = createSankalpSupabaseClient({
      supabaseUrl: 'https://example-ref.supabase.co',
      supabasePublishableKey: 'sb_publishable_demo_key',
      isSupabaseConfigured: true,
      appTimezone: 'Asia/Kolkata',
    })

    expect(client).not.toBeNull()
    expect(client?.auth).toBeDefined()
  })
})
