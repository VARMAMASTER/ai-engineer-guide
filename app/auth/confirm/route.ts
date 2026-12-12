import type { EmailOtpType, User } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { createClient } from '@/lib/db/server'
import { PROFILE_PATH, SIGN_IN_PATH, safeNext } from '@/lib/auth/routes'

async function seedDisplayName(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: User | null | undefined,
) {
  const rawName = user?.user_metadata?.display_name
  if (!user || typeof rawName !== 'string' || !rawName.trim()) return
  const displayName = rawName.trim().slice(0, 80)
  const { data: existing } = await supabase
    .from('learn_profile')
    .select('display_name')
    .maybeSingle<{ display_name: string | null }>()
  if (existing?.display_name) return
  await supabase.from('learn_profile').upsert(
    { user_id: user.id, display_name: displayName, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' },
  )
}

/**
 * Where the link in a confirmation email lands.
 *
 * Two shapes arrive here and both are handled, because which one you get
 * depends on a dashboard setting rather than on this code:
 *
 *  - `?token_hash=…&type=email` — what the email template sends when it is
 *    written the way the current docs recommend:
 *    `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}`
 *  - `?code=…` — what Supabase's DEFAULT template produces, because
 *    `{{ .ConfirmationURL }}` goes via the Auth server's own `/verify`
 *    endpoint, which then bounces to `emailRedirectTo` with a PKCE code.
 *
 * Handling only the first would mean a project on the stock template has a
 * confirmation link that lands on a page which quietly does nothing.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const next = safeNext(searchParams.get('next'), PROFILE_PATH)

  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')

  const supabase = await createClient()

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (!error) {
      await seedDisplayName(supabase, data.user)
      redirect(next)
    }
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      await seedDisplayName(supabase, data.user)
      redirect(next)
    }
  }

  redirect(`${SIGN_IN_PATH}?error=confirm`)
}
