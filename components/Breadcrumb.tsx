'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { NAV_DESTINATIONS, trailFor } from '@/lib/nav'

/** Pages with no place in a workspace that still deserve a way back. */
const STANDALONE = ['/settings', '/account', '/profile', '/kit']

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 6l-6 6 6 6" />
    </svg>
  )
}

const BACK =
  'inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--panel-border)] px-3 text-sm font-medium transition-colors hover:border-[var(--accent-line)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]'

/**
 * The way back from any page below a tab: a real Back button, and on wider
 * screens the whole trail beside it.
 *
 * The button goes UP to the parent page (`/syllabus/7/7-1-1` → Chapter 7), not
 * back through history. Up is predictable: it works the same from a shared
 * link, a search result or a bookmark, where history would leave the app.
 *
 * Settings, Account and the kit belong to no workspace, so they have no parent
 * in the nav. They get a history Back instead, falling back to Today when the
 * page was opened directly.
 */
export default function Breadcrumb() {
  const pathname = usePathname() ?? ''
  const router = useRouter()

  if (STANDALONE.includes(pathname)) {
    return (
      <nav aria-label="Breadcrumb" data-testid="breadcrumb" className="mb-4 min-w-0">
        <button
          type="button"
          data-testid="back-link"
          className={BACK}
          onClick={() => {
            if (window.history.length > 1) router.back()
            else router.push('/today')
          }}
        >
          <Chevron />
          Back
        </button>
      </nav>
    )
  }

  if (NAV_DESTINATIONS.includes(pathname)) return null
  const trail = trailFor(pathname)
  if (trail.length === 0) return null
  const parent = trail[trail.length - 1]

  return (
    <nav aria-label="Breadcrumb" data-testid="breadcrumb" className="mb-4 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      <Link href={parent.href} data-testid="back-link" className={BACK}>
        <Chevron />
        <span className="truncate">{parent.label}</span>
      </Link>

      {trail.length > 1 ? (
        <ol className="eyebrow hidden min-w-0 flex-wrap items-center md:flex">
          {trail.map((crumb, i) => (
            <li key={crumb.href} className="flex items-center">
              <Link
                href={crumb.href}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-2 hover:text-[var(--accent)]"
              >
                {crumb.label}
              </Link>
              {i < trail.length - 1 && (
                <span aria-hidden="true" className="text-[var(--text-faint)]">
                  /
                </span>
              )}
            </li>
          ))}
        </ol>
      ) : null}
    </nav>
  )
}
