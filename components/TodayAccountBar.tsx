'use client'

import Link from 'next/link'
import { signOutAction } from '@/lib/auth/actions'
import { PROFILE_PATH } from '@/lib/auth/routes'
import { useUser } from '@/lib/auth/useUser'
import { DB_CONFIGURED } from '@/lib/db/env'
import { displayNameFor, initialsFor } from '@/lib/profile/schema'
import { useProfile } from '@/lib/profile/useProfile'
import Button from './ui/Button'
import Panel from './ui/Panel'
import Tag from './ui/Tag'

/**
 * Signed-in dashboard identity strip at the top of Today.
 *
 * Renders nothing when signed out so public/offline Today stays completely
 * unchanged, static, and cacheable. Uses no `<h1>` so `TodayTasks` owns the
 * route's single heading.
 */
export default function TodayAccountBar() {
  const { user, ready } = useUser()
  const { profile } = useProfile()

  if (!DB_CONFIGURED || !ready || !user) return null

  const name = displayNameFor(profile?.displayName, user.email)
  const initials = initialsFor(profile?.displayName, user.email)

  return (
    <Panel
      className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-3"
      data-testid="today-account-bar"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-line)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
        >
          {initials}
        </span>
        <div className="flex min-w-0 flex-col">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-[var(--text)]">{name}</span>
            {profile?.targetRole ? <Tag variant="outline">{profile.targetRole}</Tag> : null}
          </div>
          {user.email ? (
            <span className="readout truncate text-[var(--text-faint)]">{user.email}</span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link href={PROFILE_PATH} prefetch={false} className="btn btn-quiet min-h-11 px-3 text-xs">
          Profile
        </Link>
        <form action={signOutAction}>
          <Button
            type="submit"
            variant="quiet"
            data-testid="today-sign-out"
            className="min-h-11 px-3 text-xs"
          >
            Log out
          </Button>
        </form>
      </div>
    </Panel>
  )
}
