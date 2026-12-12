'use client'

import Link from 'next/link'
import { signOutAction } from '@/lib/auth/actions'
import { useUser } from '@/lib/auth/useUser'
import { DB_CONFIGURED } from '@/lib/db/env'
import { ACCOUNT_PATH, PROFILE_PATH, SIGN_IN_PATH } from '@/lib/auth/routes'
import { displayNameFor } from '@/lib/profile/schema'
import { useProfile } from '@/lib/profile/useProfile'
import Button from './ui/Button'

/**
 * The way in and out of an account, from Settings.
 *
 * Renders a neutral line until `useUser` has an answer, so nothing flickers
 * between "sign in" and "signed in" on every page load.
 */
export default function AccountSection() {
  const { user, ready } = useUser()
  const { profile } = useProfile()

  if (!DB_CONFIGURED) return null

  const name = user ? displayNameFor(profile?.displayName, user.email) : null

  return (
    <section className="panel flex flex-col gap-3 p-4 md:p-5" data-testid="account-section">
      <h2 className="eyebrow">Account</h2>

      {!ready ? (
        <p className="text-sm text-[var(--text-muted)]">Checking…</p>
      ) : user ? (
        <>
          <p className="text-sm text-[var(--text-muted)]">
            Signed in as <span className="font-medium text-[var(--text)]">{name}</span>
            {user.email ? (
              <>
                {' '}
                (<span className="readout text-[var(--text)]">{user.email}</span>)
              </>
            ) : null}
            . Your progress is saved to this account.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={PROFILE_PATH} prefetch={false} className="chip" data-testid="profile-link">
              Profile
            </Link>
            <Link href={ACCOUNT_PATH} prefetch={false} className="chip" data-testid="account-link">
              Manage account
            </Link>
            <form action={signOutAction}>
              <Button type="submit" variant="quiet" data-testid="settings-sign-out">
                Log out
              </Button>
            </form>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-[var(--text-muted)]">
            Progress is stored in this browser only. Signing in carries it between devices — the
            study sections keep working either way.
          </p>
          <p>
            {/* Not prefetched: the auth pages are server-rendered on demand,
                so a prefetch is a real request for a page most visitors never
                open — and one still in flight when the tab moves on. */}
            <Link href={SIGN_IN_PATH} prefetch={false} className="chip" data-testid="sign-in-link">
              Sign in or create an account
            </Link>
          </p>
        </>
      )}
    </section>
  )
}
