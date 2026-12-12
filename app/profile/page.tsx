import type { Metadata } from 'next'
import ProfileView from '@/components/ProfileView'
import { PROFILE_PATH } from '@/lib/auth/routes'
import { requireUser } from '@/lib/auth/user'
import { createClient } from '@/lib/db/server'
import { fetchAccountProgress } from '@/lib/progress/sync'
import type { ProfileFields } from '@/lib/profile/schema'

export const metadata: Metadata = {
  title: 'Profile | Unyfide',
}

interface ProfileRow {
  display_name: string | null
  target_role: string | null
  bio: string | null
  github_url: string | null
  linkedin_url: string | null
  website_url: string | null
}

export default async function ProfilePage() {
  const user = await requireUser(PROFILE_PATH)
  const supabase = await createClient()

  const [{ data: row }, progress] = await Promise.all([
    supabase
      .from('learn_profile')
      .select('display_name, target_role, bio, github_url, linkedin_url, website_url')
      .maybeSingle<ProfileRow>(),
    fetchAccountProgress(supabase).catch(() => null),
  ])

  const initialProfile: ProfileFields = {
    displayName: row?.display_name ?? null,
    targetRole: row?.target_role ?? null,
    bio: row?.bio ?? null,
    githubUrl: row?.github_url ?? null,
    linkedinUrl: row?.linkedin_url ?? null,
    websiteUrl: row?.website_url ?? null,
  }

  return (
    <ProfileView
      email={user.email}
      initialProfile={initialProfile}
      initialSummary={{
        startDate: progress?.blob.startDate ?? null,
        completed: progress?.blob.completed ?? {},
        hours: progress?.blob.hours ?? {},
      }}
    />
  )
}
