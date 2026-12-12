'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/db/server'
import { DB_CONFIGURED } from '@/lib/db/env'
import { getCurrentUser } from '@/lib/auth/user'
import { ACCOUNT_PATH, PROFILE_PATH } from '@/lib/auth/routes'
import { parseProfileInput, type ProfileFormState } from './schema'

function str(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value : ''
}

export async function updateProfileAction(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  if (!DB_CONFIGURED) {
    return { error: 'Accounts are not configured for this deployment.', notice: null, fieldErrors: {} }
  }

  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Sign in again to update your profile.', notice: null, fieldErrors: {} }
  }

  const parsed = parseProfileInput({
    displayName: str(formData.get('displayName')),
    targetRole: str(formData.get('targetRole')),
    bio: str(formData.get('bio')),
    githubUrl: str(formData.get('githubUrl')),
    linkedinUrl: str(formData.get('linkedinUrl')),
    websiteUrl: str(formData.get('websiteUrl')),
  })

  if (!parsed.ok) {
    return { error: 'Check the highlighted fields.', notice: null, fieldErrors: parsed.fieldErrors }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('learn_profile').upsert(
    {
      user_id: user.id,
      display_name: parsed.data.displayName,
      target_role: parsed.data.targetRole,
      bio: parsed.data.bio,
      github_url: parsed.data.githubUrl,
      linkedin_url: parsed.data.linkedinUrl,
      website_url: parsed.data.websiteUrl,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  )

  if (error) {
    return { error: error.message, notice: null, fieldErrors: {} }
  }

  revalidatePath(PROFILE_PATH)
  revalidatePath(ACCOUNT_PATH)

  return {
    error: null,
    notice: 'Profile saved.',
    fieldErrors: {},
    profile: parsed.data,
  }
}
