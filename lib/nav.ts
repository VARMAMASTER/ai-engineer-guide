/**
 * Navigation, as workspaces.
 *
 * A WORKSPACE is a fixed area of the app — Plan, Interview Prep, AI
 * Engineering — and each one holds its own TABS. The set of workspaces never
 * changes shape as you move around: the desktop rail always shows every
 * workspace on its left edge and the current workspace's tabs beside it; the
 * phone shows the workspaces as the bottom tab bar and the current
 * workspace's tabs as a strip under the top bar. Nothing expands or collapses
 * depending on where you are.
 *
 * The grouping is PRESENTATIONAL ONLY. Every tab keeps the URL it has always
 * had: `/dsa` is `/dsa`, not `/prep/dsa`. Nothing under `app/` moved, so
 * bookmarks, the service worker's cached pages and the e2e suite keep working.
 * `workspaceFor()` is what places a URL in its workspace.
 *
 * A workspace deliberately has no `href` of its own. Where it lands is its
 * first tab — or, in the UI, the tab you last had open in it (see
 * `components/useLastTabs.ts`). Giving it an `{ href, label }` shape would
 * also make the command palette, which harvests this module for anything so
 * shaped, list "Plan" as a page.
 */

export interface NavItem {
  href: string
  label: string
  /** Compact label for tight cells. Ten characters or fewer. */
  short: string
}

export interface NavWorkspace {
  /** Icon key, storage key and test handle. Not a route. */
  id: string
  label: string
  /** Tab-bar label: the phone's bottom bar has to fit 390px. */
  short: string
  /** One line under the workspace name in the rail. */
  blurb: string
  /** The tabs inside this workspace, in order. Never empty. */
  tabs: NavItem[]
}

/** Settings belongs to the whole system, not one workspace: it hangs off the top bar. */
export const SETTINGS_ITEM: NavItem = {
  href: '/settings',
  label: 'Settings',
  short: 'Settings',
}

export const WORKSPACES: NavWorkspace[] = [
  {
    id: 'plan',
    label: 'Plan',
    short: 'Plan',
    blurb: 'What to do today, and the six-month map',
    tabs: [
      { href: '/today', label: 'Today', short: 'Today' },
      { href: '/roadmap', label: 'Roadmap', short: 'Roadmap' },
    ],
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    short: 'Dash',
    blurb: 'Morning routine, hot AI news, POTD and streaks',
    tabs: [{ href: '/dashboard', label: 'Overview', short: 'Overview' }],
  },
  {
    id: 'prep',
    label: 'Interview Prep',
    short: 'Prep',
    blurb: 'Coding, design and the loop itself',
    tabs: [
      { href: '/dsa', label: 'DSA', short: 'DSA' },
      { href: '/system-design', label: 'System Design', short: 'Design' },
      { href: '/lld', label: 'Low-Level Design', short: 'LLD' },
      { href: '/cs-fundamentals', label: 'CS Fundamentals', short: 'CS' },
      { href: '/behavioural', label: 'Behavioural', short: 'Stories' },
      { href: '/companies', label: 'Companies', short: 'Loops' },
      { href: '/mock', label: 'Mock', short: 'Mock' },
      { href: '/revise', label: 'Revise', short: 'Revise' },
    ],
  },
  {
    id: 'ai',
    label: 'AI Engineering',
    short: 'AI Eng',
    blurb: 'Courses, builds and what is shipping',
    tabs: [
      { href: '/courses', label: 'Courses', short: 'Courses' },
      { href: '/ai-ml', label: 'AI / ML', short: 'AI/ML' },
      { href: '/projects', label: 'Projects', short: 'Build' },
      { href: '/hardware', label: 'GPU / Hardware', short: 'Hardware' },
      { href: '/reading', label: 'Reading', short: 'Reading' },
      { href: '/feed', label: 'AI Feed', short: 'Feed' },
    ],
  },
  {
    // The AI Engineer & FDE syllabus. Its pages are `/syllabus/...`, but its
    // other two tabs sit at the top level rather than under `/syllabus/` so a
    // tab never prefix-matches another tab in the same workspace (`isActive`
    // would light both).
    id: 'syllabus',
    label: 'Syllabus',
    short: 'Syllabus',
    blurb: 'AI Engineer and FDE, chapter by chapter',
    tabs: [
      { href: '/syllabus', label: 'Timeline', short: 'Timeline' },
      { href: '/capstones', label: 'Capstones & loop', short: 'Capstones' },
      { href: '/job-market', label: 'Job market', short: 'Jobs' },
      // Signed-in only (lib/auth/routes.ts): the owner's own resume questions.
      { href: '/question-bank', label: 'Question bank', short: 'Questions' },
    ],
  },
  {
    id: 'hobbies',
    label: 'Hobbies',
    short: 'Hobbies',
    blurb: 'Add works, tick the calendar and track streaks',
    tabs: [
      { href: '/hobbies', label: 'Works', short: 'Works' },
      { href: '/hobbies-analytics', label: 'Analytics', short: 'Analytics' },
    ],
  },
]

/** Every tab in every workspace, in nav order. */
export const ALL_TABS: NavItem[] = WORKSPACES.flatMap((w) => w.tabs)

/**
 * Tabs whose page is rendered per visitor and never prefetched: the question
 * bank reads the visitor's own database row, so a prefetch is a wasted (and,
 * signed out, slow) database round trip, the same reason the Account link is
 * `prefetch={false}`.
 */
const NO_PREFETCH = new Set(['/question-bank'])

/** `false` for a link that must not be prefetched, otherwise the default. */
export function prefetchFor(href: string): false | undefined {
  return NO_PREFETCH.has(href) ? false : undefined
}

/** Where a workspace lands when nothing better is remembered: its first tab. */
export function landingFor(workspace: NavWorkspace): string {
  return workspace.tabs[0].href
}

/**
 * Every URL the nav can reach, deduped and in nav order.
 *
 * Derived, never written out: the route sweep checks each of these has a page,
 * so a tab that leads nowhere fails the build rather than shipping a 404.
 */
export const NAV_DESTINATIONS: string[] = Array.from(
  new Set([...ALL_TABS.map((t) => t.href), SETTINGS_ITEM.href]),
)

/** True when `href` is the tab that owns `pathname` (including its children). */
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** True when `pathname` is anywhere inside `workspace`. */
export function isWorkspaceActive(pathname: string, workspace: NavWorkspace): boolean {
  return workspace.tabs.some((tab) => isActive(pathname, tab.href))
}

/** The workspace that owns `pathname`, or undefined for Settings, `/kit`, a 404. */
export function workspaceFor(pathname: string): NavWorkspace | undefined {
  return WORKSPACES.find((w) => isWorkspaceActive(pathname, w))
}

/** The tab within `workspace` that owns `pathname`, if any. */
export function tabFor(pathname: string, workspace: NavWorkspace): NavItem | undefined {
  return workspace.tabs.find((tab) => isActive(pathname, tab.href))
}

/** One step of a trail: enough to link to it, nothing that names the leaf. */
export interface Crumb {
  href: string
  label: string
}

/**
 * The pages between a tab and a deep leaf that are real pages of their own.
 *
 * Most deep pages sit directly under their tab (`/dsa/arrays-hashing`). Two
 * areas go one level deeper, and that middle level is a page you want to get
 * back to: a course's contents (`/courses/<course>`) above its parts, and a
 * syllabus chapter (`/syllabus/<n>`) above its topics and module notes. Any
 * other in-between path (`/syllabus/7/notes`) is not a page and is skipped.
 */
function middleLabel(path: string): string | null {
  const chapter = /^\/syllabus\/(\d+)$/.exec(path)
  if (chapter) return `Chapter ${chapter[1]}`
  if (/^\/courses\/[^/]+$/.test(path)) return 'Course contents'
  return null
}

/**
 * The way back up from `pathname`, outermost first — never the page itself.
 *
 * `/dsa/arrays-hashing` sits under the DSA tab: `[DSA]`. A syllabus topic sits
 * under its chapter, which sits under the Timeline: `[Timeline, Chapter 7]`. A
 * tab's own page (`/dsa`, `/today`) is already marked in the nav, so it gets
 * `[]`, and so does any route `workspaceFor` cannot place — Settings, `/kit`, a
 * 404. The workspace is not a crumb: it has no page of its own to go back to,
 * and the rail / tab bar already says which one you are in.
 */
export function trailFor(pathname: string): Crumb[] {
  const workspace = workspaceFor(pathname)
  if (!workspace) return []
  const tab = tabFor(pathname, workspace)
  if (!tab || pathname === tab.href) return []

  const trail: Crumb[] = [{ href: tab.href, label: tab.label }]
  const rest = pathname.slice(tab.href.length).split('/').filter(Boolean)
  let path = tab.href
  // Every prefix strictly between the tab and the leaf.
  for (const segment of rest.slice(0, -1)) {
    path += `/${segment}`
    const label = middleLabel(path)
    if (label) trail.push({ href: path, label })
  }
  return trail
}

/** The page one level up from `pathname` — where a back button goes. */
export function parentOf(pathname: string): Crumb | null {
  return trailFor(pathname).at(-1) ?? null
}
