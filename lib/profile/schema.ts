import { z } from 'zod'

export interface ProfileFields {
  displayName: string | null
  targetRole: string | null
  bio: string | null
  githubUrl: string | null
  linkedinUrl: string | null
  websiteUrl: string | null
}

export type ProfileFieldName = keyof ProfileFields

export interface ProfileFormState {
  error: string | null
  notice: string | null
  fieldErrors: Partial<Record<ProfileFieldName, string>>
  profile?: ProfileFields
}

export const EMPTY_PROFILE_FORM_STATE: ProfileFormState = {
  error: null,
  notice: null,
  fieldErrors: {},
}

function emptyToNull(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const trimmed = v.trim()
  return trimmed === '' ? null : trimmed
}

function optionalHttpUrl(max: number) {
  return z.preprocess(
    emptyToNull,
    z
      .string()
      .max(max, `Use ${max} characters or fewer.`)
      .refine(
        (val) => {
          try {
            const url = new URL(val)
            return url.protocol === 'http:' || url.protocol === 'https:'
          } catch {
            return false
          }
        },
        { message: 'Use a full http:// or https:// URL.' },
      )
      .nullable(),
  )
}

function optionalText(max: number) {
  return z.preprocess(
    emptyToNull,
    z.string().max(max, `Use ${max} characters or fewer.`).nullable(),
  )
}

const ProfileSchema = z.object({
  displayName: optionalText(80),
  targetRole: optionalText(80),
  bio: optionalText(400),
  githubUrl: optionalHttpUrl(300),
  linkedinUrl: optionalHttpUrl(300),
  websiteUrl: optionalHttpUrl(300),
})

export type ParseProfileResult =
  | { ok: true; data: ProfileFields }
  | { ok: false; fieldErrors: Partial<Record<ProfileFieldName, string>> }

export function parseProfileInput(raw: Record<string, unknown>): ParseProfileResult {
  const result = ProfileSchema.safeParse(raw)
  if (result.success) return { ok: true, data: result.data }

  const fieldErrors: Partial<Record<ProfileFieldName, string>> = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as ProfileFieldName | undefined
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
  }
  return { ok: false, fieldErrors }
}

/** Human-facing name: saved display name, else email local-part, else "Member". */
export function displayNameFor(displayName: string | null | undefined, email: string | null | undefined): string {
  const clean = displayName?.trim()
  if (clean) return clean
  const mail = email?.trim()
  if (mail) {
    const at = mail.indexOf('@')
    return at > 0 ? mail.slice(0, at) : mail
  }
  return 'Member'
}

/** Two-character avatar monogram derived from display name or email. */
export function initialsFor(displayName: string | null | undefined, email: string | null | undefined): string {
  const label = displayName?.trim() || email?.trim().split('@')[0] || ''
  if (!label) return 'U'
  const words = label.split(/[\s._-]+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
  }
  const single = words[0] ?? label
  return single.slice(0, 2).toUpperCase()
}
