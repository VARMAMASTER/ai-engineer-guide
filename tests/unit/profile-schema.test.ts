import { describe, expect, it } from 'vitest'
import { displayNameFor, initialsFor, parseProfileInput } from '@/lib/profile/schema'

describe('parseProfileInput', () => {
  it('trims valid fields and turns blank strings into null', () => {
    const parsed = parseProfileInput({
      displayName: '  Sai Kiran Varma  ',
      targetRole: '  AI Engineer  ',
      bio: '  ',
      githubUrl: 'https://github.com/varmamaster',
      linkedinUrl: '',
      websiteUrl: '   ',
    })
    expect(parsed).toEqual({
      ok: true,
      data: {
        displayName: 'Sai Kiran Varma',
        targetRole: 'AI Engineer',
        bio: null,
        githubUrl: 'https://github.com/varmamaster',
        linkedinUrl: null,
        websiteUrl: null,
      },
    })
  })

  it('rejects non-http(s) URLs such as javascript:', () => {
    const parsed = parseProfileInput({
      displayName: 'Ada',
      targetRole: '',
      bio: '',
      githubUrl: 'javascript:alert(1)',
      linkedinUrl: '',
      websiteUrl: '',
    })
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) expect(parsed.fieldErrors.githubUrl).toMatch(/https?:\/\//i)
  })

  it('rejects fields exceeding length limits', () => {
    const parsed = parseProfileInput({
      displayName: 'a'.repeat(81),
      targetRole: 'b'.repeat(81),
      bio: 'c'.repeat(401),
      githubUrl: '',
      linkedinUrl: '',
      websiteUrl: '',
    })
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) {
      expect(parsed.fieldErrors.displayName).toBeTruthy()
      expect(parsed.fieldErrors.targetRole).toBeTruthy()
      expect(parsed.fieldErrors.bio).toBeTruthy()
    }
  })
})

describe('displayNameFor and initialsFor', () => {
  it('prefers displayName and falls back to email prefix', () => {
    expect(displayNameFor('Sai Kiran', 'sai@example.com')).toBe('Sai Kiran')
    expect(displayNameFor('   ', 'sai.varma@example.com')).toBe('sai.varma')
    expect(displayNameFor(null, null)).toBe('Member')
  })

  it('computes clean two-letter initials', () => {
    expect(initialsFor('Sai Kiran Varma', 'sai@example.com')).toBe('SV')
    expect(initialsFor('Ada', 'ada@example.com')).toBe('AD')
    expect(initialsFor(null, 'nsaikiranvarma@gmail.com')).toBe('NS')
    expect(initialsFor(null, null)).toBe('U')
  })
})
