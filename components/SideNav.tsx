'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { WORKSPACES, isActive, prefetchFor, workspaceFor } from '@/lib/nav'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import { weekNumber } from '@/lib/progress/selectors'
import { todayIso } from '@/lib/date'
import NavIcon from './NavIcon'
import { useBareChrome } from './useBareChrome'
import { useLastTabs } from './useLastTabs'
import WorkspaceMenu from './WorkspaceMenu'

const TOTAL_WEEKS = 26

const ROW =
  'relative flex min-h-11 items-center gap-3 rounded-[var(--radius-sm)] px-3 text-sm transition-colors'

function rowClass(active: boolean): string {
  return [
    ROW,
    active
      ? 'nav-pill font-medium'
      : 'text-[var(--text-muted)] hover:bg-[var(--track)] hover:text-[var(--text)]',
  ].join(' ')
}

/** The 2px accent tick that marks the active row. */
function Tick({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={[
        'absolute left-0 h-4 w-[2px] rounded-full',
        active ? 'bg-[var(--accent)]' : 'bg-transparent',
      ].join(' ')}
    />
  )
}

/**
 * The desktop rail: one column. At the top, a dropdown naming the workspace
 * you are in (`WorkspaceMenu`); under it, that workspace's tabs; at the foot,
 * the week readout. The rail never changes shape as you move around — only
 * the tab list follows the workspace.
 *
 * On a page that belongs to no workspace (Settings, the kit, a 404) the rail
 * shows Plan, with no tab marked — the frame stays put.
 *
 * Exactly one `aria-current="page"` lives in here, on the active tab.
 */
export default function SideNav() {
  // The auth pages render their own minimal header; see useBareChrome.
  const bare = useBareChrome()
  const pathname = usePathname() ?? ''
  const hydrated = useHydrated()
  const startDate = useProgress((s) => s.startDate)
  const week = hydrated ? weekNumber(startDate, todayIso()) : null
  const landing = useLastTabs(pathname)
  const current = workspaceFor(pathname)
  const shown = current ?? WORKSPACES[0]

  // AFTER every hook. An early return above them would change this
  // component's hook count when you navigate to /sign-in while it is still
  // mounted, which is a rules-of-hooks violation and a crash, not a warning.
  if (bare) return null
  return (
    <nav
      data-testid="side-nav"
      aria-label="Workspaces"
      className="panel panel-flush sticky top-0 hidden h-dvh w-[var(--rail-w)] shrink-0 rounded-none border-y-0 border-l-0 md:flex"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="px-3 pt-5 pb-4">
          <WorkspaceMenu shown={shown} current={current} landing={landing} pathname={pathname} />
        </div>

        <ul data-testid="side-nav-tabs" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-4">
          {shown.tabs.map((tab) => {
            const on = isActive(pathname, tab.href)
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  prefetch={prefetchFor(tab.href)}
                  aria-current={on ? 'page' : undefined}
                  data-active={on ? 'true' : 'false'}
                  className={rowClass(on)}
                >
                  <Tick active={on} />
                  <NavIcon name={tab.href} className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="border-t border-[var(--panel-border)] px-4 py-4">
          <p className="readout text-[var(--text-muted)]">
            WEEK <span className="text-[var(--text)]">{week === null ? '··' : String(week).padStart(2, '0')}</span>
            <span className="text-[var(--text-faint)]"> / {TOTAL_WEEKS}</span>
          </p>
          <p className="readout mt-1 text-[var(--text-faint)]">
            {startDate === null || !hydrated ? 'NO START DATE' : `FROM ${startDate}`}
          </p>
        </div>
      </div>
    </nav>
  )
}
