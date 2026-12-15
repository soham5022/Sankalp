import { getSupabaseClient } from './supabase.ts'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export interface AvatarUploadResult {
  readonly ok: boolean
  readonly avatarPath?: string
  readonly signedUrl?: string
  readonly error?: string
}

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return 'Please upload a JPEG, PNG, or WebP image.'
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return 'Profile pictures must be 2 MB or smaller.'
  }
  return null
}

export async function uploadUserAvatar(
  userId: string,
  file: File,
): Promise<AvatarUploadResult> {
  const validationError = validateAvatarFile(file)
  if (validationError) {
    return { ok: false, error: validationError }
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    return { ok: false, error: 'Supabase client is unavailable.' }
  }

  const ext = MIME_TO_EXT[file.type] ?? 'png'
  const path = `${userId}/avatar.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, {
      upsert: true,
      contentType: file.type,
    })

  if (uploadError) {
    return { ok: false, error: uploadError.message }
  }

  const { error: dbError } = await supabase
    .from('profiles')
    .update({ avatar_path: path })
    .eq('id', userId)

  if (dbError) {
    return { ok: false, error: dbError.message }
  }

  const { data: signed } = await supabase.storage
    .from('avatars')
    .createSignedUrl(path, 3600)

  return {
    ok: true,
    avatarPath: path,
    signedUrl: signed?.signedUrl,
  }
}

export async function removeUserAvatar(
  userId: string,
  currentPath: string | null,
): Promise<{ readonly ok: boolean; readonly error?: string }> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    return { ok: false, error: 'Supabase client is unavailable.' }
  }

  if (currentPath) {
    await supabase.storage.from('avatars').remove([currentPath])
  }

  const { error } = await supabase
    .from('profiles')
    .update({ avatar_path: null })
    .eq('id', userId)

  if (error) {
    return { ok: false, error: error.message }
  }

  return { ok: true }
}
