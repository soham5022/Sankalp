import { describe, expect, it } from 'vitest'
import { validateAvatarFile } from './avatarStorage.ts'
import { isSafeInternalRedirect } from './redirect.ts'

describe('avatarStorage validation', () => {
  it('accepts valid JPEG, PNG, and WebP files within 2 MB', () => {
    const validPng = new File([new Uint8Array(1024)], 'avatar.png', {
      type: 'image/png',
    })
    const validJpg = new File([new Uint8Array(2048)], 'photo.jpg', {
      type: 'image/jpeg',
    })
    const validWebp = new File([new Uint8Array(4096)], 'pic.webp', {
      type: 'image/webp',
    })

    expect(validateAvatarFile(validPng)).toBeNull()
    expect(validateAvatarFile(validJpg)).toBeNull()
    expect(validateAvatarFile(validWebp)).toBeNull()
  })

  it('rejects unsupported MIME types such as SVG or PDF', () => {
    const svgFile = new File(['<svg></svg>'], 'evil.svg', {
      type: 'image/svg+xml',
    })
    const pdfFile = new File(['%PDF'], 'doc.pdf', {
      type: 'application/pdf',
    })

    expect(validateAvatarFile(svgFile)).toMatch(/JPEG, PNG, or WebP/i)
    expect(validateAvatarFile(pdfFile)).toMatch(/JPEG, PNG, or WebP/i)
  })

  it('rejects files larger than 2 MB', () => {
    const hugePng = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'huge.png', {
      type: 'image/png',
    })
    expect(validateAvatarFile(hugePng)).toMatch(/2 MB or smaller/i)
  })
})

describe('isSafeInternalRedirect', () => {
  it('allows relative internal app paths only', () => {
    expect(isSafeInternalRedirect('/app')).toBe(true)
    expect(isSafeInternalRedirect('/app/settings?tab=goals')).toBe(true)
    expect(isSafeInternalRedirect('/admin')).toBe(true)
  })

  it('blocks protocol-relative, external, or malformed redirect targets', () => {
    expect(isSafeInternalRedirect('//evil.com')).toBe(false)
    expect(isSafeInternalRedirect('/\\evil.com')).toBe(false)
    expect(isSafeInternalRedirect('https://evil.com')).toBe(false)
    expect(isSafeInternalRedirect('javascript:alert(1)')).toBe(false)
    expect(isSafeInternalRedirect('')).toBe(false)
    expect(isSafeInternalRedirect(null)).toBe(false)
  })
})
