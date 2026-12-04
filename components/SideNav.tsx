'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { WORKSPACES, isActive, workspaceFor } from '@/lib/nav'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import { weekNumber } from '@/lib/progress/selectors'
import { todayIso } from '@/lib/date'
import NavIcon from './NavIcon'
import { useBareChrome } from './useBareChrome'
import { useLastTabs } from './useLastTabs'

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
 * The desktop rail, as two fixed columns.
 *
 * Left: every workspace, always, in the same order — the switcher. Right: the
 * tabs of the workspace you are in, under its name. The rail never changes
 * shape as you move around; the only thing that changes is which workspace's
 * tabs fill the right column, which is the whole point of a workspace.
 *
 * On a page that belongs to no workspace (Settings, the kit, a 404) the right
 * column shows Plan, with no tab marked — the frame stays put.
 *
 * Exactly one `aria-current="page"` lives in here, on the active tab. The
 * workspace buttons mark themselves with `data-active` and the accent, not
 * `aria-current`: a workspace is not a page.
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
      <ul
        data-testid="workspace-switcher"
        className="flex w-[var(--switcher-w)] shrink-0 flex-col items-center gap-1.5 border-r border-[var(--panel-border)] px-2 pt-5"
      >
        <li className="mb-3">
          <Link
            href="/today"
            aria-label="Unyfide home"
            className="readout flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent)] text-[0.95rem] font-semibold text-[var(--bg)]"
          >
            U
          </Link>
        </li>
        {WORKSPACES.map((w) => {
          const on = current?.id === w.id
          return (
            <li key={w.id} className="w-full">
              <Link
                href={landing(w)}
                title={w.label}
                data-workspace={w.id}
                data-active={on ? 'true' : 'false'}
                className={[
                  'relative flex w-full flex-col items-center gap-1 rounded-[var(--radius-sm)] py-2 transition-colors',
                  on
                    ? 'nav-pill'
                    : 'text-[var(--text-muted)] hover:bg-[var(--track)] hover:text-[var(--text)]',
                ].join(' ')}
              >
                <Tick active={on} />
                <NavIcon name={w.id} className="h-5 w-5 shrink-0" />
                <span className="readout text-[0.625rem] leading-none">{w.short}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="px-4 pt-6 pb-4">
          <p className="eyebrow">Workspace</p>
          <p
            data-testid="workspace-name"
            className="mt-1 font-[family-name:var(--font-display)] text-[1.0625rem] leading-tight font-semibold tracking-tight"
          >
            {shown.label}
          </p>
          <p className="mt-1 text-xs leading-snug text-[var(--text-faint)]">{shown.blurb}</p>
        </div>

        <ul data-testid="side-nav-tabs" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-4">
          {shown.tabs.map((tab) => {
            const on = isActive(pathname, tab.href)
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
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
