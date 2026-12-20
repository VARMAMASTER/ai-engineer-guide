/**
 * One 20px stroke glyph per nav destination, drawn from the same 24-unit grid
 * with the same 1.6 stroke so the rail and the tab bar read as a set.
 * `currentColor` throughout, so the active accent flows through without a
 * second token.
 *
 * Keys are route paths for tabs, and the workspace id for workspaces.
 */
const PATHS: Record<string, React.ReactNode> = {
  // Plan workspace — a compass: where you are and which way is next.
  plan: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M15.6 8.4l-2.2 5-5 2.2 2.2-5z" />
    </>
  ),
  // Interview Prep workspace — a target: the offer you are aiming at.
  prep: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="4.8" />
      <circle cx="12" cy="12" r="1.2" />
    </>
  ),
  // AI Engineering workspace — a chip with its pins.
  ai: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <path d="M10 10h4v4h-4z" />
      <path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
    </>
  ),
  // Syllabus workspace — a stack of chapters, the open one on top.
  syllabus: (
    <>
      <path d="M4 7.5L12 4l8 3.5-8 3.5z" />
      <path d="M4 12l8 3.5 8-3.5" />
      <path d="M4 16.5L12 20l8-3.5" />
    </>
  ),
  // Timeline — milestones along a line, the way the syllabus reads.
  '/syllabus': (
    <>
      <path d="M3 12h18" />
      <circle cx="6" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="18" cy="12" r="2" />
      <path d="M6 6v4M12 14v4M18 6v4" />
    </>
  ),
  // Capstones — a flag on the finish line.
  '/capstones': (
    <>
      <path d="M6 21V4" />
      <path d="M6 4.5h11l-2.5 4 2.5 4H6" />
    </>
  ),
  // Job market — bars of how often postings ask for a skill.
  '/job-market': (
    <>
      <path d="M4 20h16" />
      <path d="M7 20v-6M12 20V8M17 20v-9" />
    </>
  ),
  // Question bank — a speech bubble with a question in it.
  '/question-bank': (
    <>
      <path d="M4 5.5h16v10H10l-4 3.5v-3.5H4z" />
      <path d="M10.2 8.6a1.9 1.9 0 113 1.5c-.7.4-1.2.9-1.2 1.6" />
      <path d="M12 13.4v.1" />
    </>
  ),
  // Today — a day cell inside the calendar month.
  '/today': (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M8.5 15.5l2.2 2.2 4.3-4.6" />
    </>
  ),
  // Roadmap — six month markers on one spine.
  '/roadmap': (
    <>
      <path d="M12 3v18" />
      <circle cx="12" cy="6" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M14 6h5M5 12h5M14 18h5" />
    </>
  ),
  // DSA — a traversal through a small graph.
  '/dsa': (
    <>
      <circle cx="6" cy="6" r="2.4" />
      <circle cx="18" cy="9" r="2.4" />
      <circle cx="9" cy="18" r="2.4" />
      <path d="M8.1 7.2l7.8 1.4M16.6 11l-6 5.2M7.4 8l1.2 7.7" />
    </>
  ),
  // System Design — service boxes wired together.
  '/system-design': (
    <>
      <rect x="3" y="3.5" width="7" height="6" rx="1.5" />
      <rect x="14" y="14.5" width="7" height="6" rx="1.5" />
      <rect x="3" y="14.5" width="7" height="6" rx="1.5" />
      <path d="M10 6.5h4a3.5 3.5 0 0 1 3.5 3.5v4.5M6.5 9.5v5" />
    </>
  ),
  // Projects — something shipped.
  '/projects': (
    <>
      <path d="M12 2.8l8 4.2v9.9l-8 4.3-8-4.3V7z" />
      <path d="M4.3 7.2L12 11.3l7.7-4.1M12 11.3V21" />
    </>
  ),
  // AI / ML — a two-layer network.
  '/ai-ml': (
    <>
      <circle cx="6" cy="6.5" r="1.9" />
      <circle cx="6" cy="17.5" r="1.9" />
      <circle cx="18" cy="12" r="1.9" />
      <path d="M7.8 7.5l8.5 3.6M7.8 16.5l8.5-3.6" />
      <path d="M12 3.2v3M12 17.8v3" />
    </>
  ),
  // Reading — an open paper.
  '/reading': (
    <>
      <path d="M3 5.5h6.5A2.5 2.5 0 0 1 12 8v11a2.2 2.2 0 0 0-2.2-2.2H3z" />
      <path d="M21 5.5h-6.5A2.5 2.5 0 0 0 12 8v11a2.2 2.2 0 0 1 2.2-2.2H21z" />
    </>
  ),
  // Low-Level Design — a class box with its members.
  '/lld': (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M4 8.5h16M7.5 12.2h9M7.5 16h5.5" />
    </>
  ),
  // AI Feed — the broadcast arcs of a syndication feed.
  '/feed': (
    <>
      <circle cx="6" cy="18" r="1.9" />
      <path d="M4.2 12.4a7.4 7.4 0 0 1 7.4 7.4" />
      <path d="M4.2 6.6A13.2 13.2 0 0 1 17.4 19.8" />
    </>
  ),
  // CS Fundamentals — the die at the bottom of everything.
  '/cs-fundamentals': (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.8" />
      <path d="M10 3.2v3.8M14 3.2v3.8M10 17v3.8M14 17v3.8M3.2 10H7M3.2 14H7M17 10h3.8M17 14h3.8" />
    </>
  ),
  // GPU / Hardware — a board with its heat fins.
  '/hardware': (
    <>
      <rect x="4.5" y="6.5" width="15" height="11" rx="2" />
      <path d="M8.5 10.5v3M12 10.5v3M15.5 10.5v3" />
      <path d="M8 6.5v-3M16 6.5v-3M8 20.5v-3M16 20.5v-3" />
    </>
  ),
  // Behavioural — a story told to someone.
  '/behavioural': (
    <>
      <path d="M20.5 14.5a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 3.5V6a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20.5 6z" />
      <path d="M9 8.5h6M9 12h4" />
    </>
  ),
  // Companies — the loop you interview through.
  '/companies': (
    <>
      <rect x="3.2" y="7.5" width="17.6" height="13" rx="2" />
      <path d="M8.5 7.5V5.3a1.8 1.8 0 0 1 1.8-1.8h3.4a1.8 1.8 0 0 1 1.8 1.8v2.2" />
      <path d="M3.2 12.6h17.6M11 12v1.8h2V12" />
    </>
  ),
  // Mock — the clock you run the round against.
  '/mock': (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 8.8V13l2.8 1.8" />
      <path d="M9.2 2.8h5.6" />
    </>
  ),
  // Courses — an open book. Long-form reading, not a deck and not a plan.
  '/courses': (
    <>
      <path d="M12 6.4C9.8 4.9 7.2 4.2 3.8 4.2v13c3.4 0 6 .7 8.2 2.2 2.2-1.5 4.8-2.2 8.2-2.2v-13c-3.4 0-6 .7-8.2 2.2z" />
      <path d="M12 6.4v13" />
    </>
  ),
  // Revise — a card being flipped.
  '/revise': (
    <>
      <rect x="3" y="6.5" width="13" height="13" rx="2" />
      <path d="M8 3.5h11a2 2 0 0 1 2 2v11" />
      <path d="M6.5 12.5h6M6.5 15.8h3.5" />
    </>
  ),
  // Settings — the three things you can actually change.
  '/settings': (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle cx="9" cy="7" r="2.1" />
      <circle cx="15" cy="12" r="2.1" />
      <circle cx="8" cy="17" r="2.1" />
    </>
  ),
  // Hobbies workspace — a rounded calendar square with a tick.
  hobbies: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3v3.5M16 3v3.5" />
      <path d="M8 13l2.7 2.7L16.2 10" />
    </>
  ),
  // Works — checklist rows for daily hobbies and habits.
  '/hobbies': (
    <>
      <path d="M4.5 7l1.8 1.8L9.5 5.6" />
      <path d="M12.5 7.2h7" />
      <path d="M4.5 12.5l1.8 1.8 3.2-3.2" />
      <path d="M12.5 12.7h7" />
      <path d="M5 18h14.5" />
    </>
  ),
  // Hobbies Analytics — trend line rising over axes.
  '/hobbies-analytics': (
    <>
      <path d="M4 19.5h16" />
      <path d="M4 19.5V5" />
      <path d="M6.5 15.5l4-4 3.5 3 5-6" />
      <path d="M16 8.5h3v3" />
    </>
  ),
  // Dashboard workspace — a four-tile overview grid.
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="1.6" />
      <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="1.6" />
      <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1.6" />
      <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1.6" />
    </>
  ),
  // Dashboard Overview — an activity pulse inside a frame.
  '/dashboard': (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M7 14l3-3.5 3 2.5 4-5" />
    </>
  ),
  // Account — a person. Shown in the top bar only once signed in, so this
  // glyph is the one visible confirmation that logging in did something.
  '/account': (
    <>
      <circle cx="12" cy="8.2" r="3.4" />
      <path d="M4.8 20.2c1.1-3.9 4-5.9 7.2-5.9s6.1 2 7.2 5.9" />
    </>
  ),
}

export const NAV_ICON_NAMES = Object.keys(PATHS)

export default function NavIcon({ name, className }: { name: string; className?: string }) {
  const path = PATHS[name]
  if (!path) return null
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {path}
    </svg>
  )
}
