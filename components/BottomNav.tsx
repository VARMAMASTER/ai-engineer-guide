'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { WORKSPACES, prefetchFor, workspaceFor } from '@/lib/nav'
import NavIcon from './NavIcon'
import { useBareChrome } from './useBareChrome'
import { useLastTabs } from './useLastTabs'

/**
 * The phone's workspace switcher: every workspace, permanently, in a fixed
 * order. The tabs of the one you are in are the strip under the top bar
 * (`SectionTabs`). Tapping a workspace returns to the tab you last had open
 * in it — see `useLastTabs`.
 */
export default function BottomNav() {
  // The auth pages render their own minimal header; see useBareChrome.
  const bare = useBareChrome()
  const pathname = usePathname() ?? ''
  const landing = useLastTabs(pathname)
  const current = workspaceFor(pathname)

  // AFTER every hook. An early return above them would change this
  // component's hook count when you navigate to /sign-in while it is still
  // mounted, which is a rules-of-hooks violation and a crash, not a warning.
  if (bare) return null
  return (
    <nav
      data-testid="bottom-nav"
      aria-label="Workspaces"
      className="panel panel-flush fixed inset-x-0 bottom-0 z-50 flex rounded-none border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {WORKSPACES.map((w) => {
        const active = current?.id === w.id
        return (
          <Link
            key={w.id}
            href={landing(w)}
            prefetch={prefetchFor(landing(w))}
            aria-label={w.label}
            data-active={active ? 'true' : 'false'}
            data-workspace={w.id}
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 px-1 py-2"
          >
            <span
              className={[
                'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                active ? 'nav-pill' : 'text-[var(--text-muted)]',
              ].join(' ')}
            >
              <NavIcon name={w.id} className="h-[18px] w-[18px]" />
            </span>
            <span
              className={[
                'readout text-[0.625rem] leading-none',
                active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]',
              ].join(' ')}
            >
              {w.short}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
