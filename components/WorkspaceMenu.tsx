'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { WORKSPACES, prefetchFor, type NavWorkspace } from '@/lib/nav'
import NavIcon from './NavIcon'

/**
 * The desktop workspace picker: one button at the top of the rail showing the
 * workspace you are in, opening a list of every workspace beneath it.
 *
 * It only ever opens because you clicked it, and it closes on a pick, on
 * Escape, on a click anywhere else, and on navigation — nothing here appears
 * on its own.
 *
 * Each option is a link, not a button, so middle-click and "open in new tab"
 * work and the landing is visible on hover. Where it lands is the tab you last
 * had open in that workspace (`landing`, from `useLastTabs`).
 */
export default function WorkspaceMenu({
  shown,
  current,
  landing,
  pathname,
}: {
  /** The workspace whose name the button shows. */
  shown: NavWorkspace
  /** The workspace that owns the page, if any — the one marked in the list. */
  current: NavWorkspace | undefined
  landing: (workspace: NavWorkspace) => string
  pathname: string
}) {
  const [open, setOpen] = useState(false)
  const [openedAt, setOpenedAt] = useState(pathname)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()

  // A route change closes the menu. Derived during render rather than in an
  // effect: the menu belongs to the page it was opened on.
  if (open && openedAt !== pathname) {
    setOpen(false)
    setOpenedAt(pathname)
  }

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    // Put focus on the first option, so the keyboard picks up where the eye is.
    box.current?.querySelector<HTMLElement>('[data-workspace]')?.focus()
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={box} className="relative" data-testid="workspace-switcher">
      <button
        ref={button}
        type="button"
        data-testid="workspace-menu-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setOpenedAt(pathname)
          setOpen((o) => !o)
        }}
        className="flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--panel-border)] px-3 py-2 text-left transition-colors hover:bg-[var(--track)]"
      >
        <span className="nav-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)]">
          <NavIcon name={shown.id} className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="eyebrow block">Workspace</span>
          <span
            data-testid="workspace-name"
            className="block truncate font-[family-name:var(--font-display)] text-[0.9375rem] leading-tight font-semibold tracking-tight"
          >
            {shown.label}
          </span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={[
            'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform',
            open ? 'rotate-180' : '',
          ].join(' ')}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          id={listId}
          data-testid="workspace-menu"
          aria-label="Switch workspace"
          className="panel-solid absolute inset-x-0 top-full z-40 mt-1.5 flex flex-col gap-0.5 rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--panel-solid)] p-1.5 shadow-lg"
        >
          {WORKSPACES.map((w) => {
            const on = current?.id === w.id
            return (
              <li key={w.id}>
                <Link
                  href={landing(w)}
                  prefetch={prefetchFor(landing(w))}
                  data-workspace={w.id}
                  data-active={on ? 'true' : 'false'}
                  onClick={() => setOpen(false)}
                  className={[
                    'flex min-h-11 items-start gap-3 rounded-[var(--radius-sm)] px-2.5 py-2 transition-colors',
                    on ? 'nav-pill' : 'hover:bg-[var(--track)]',
                  ].join(' ')}
                >
                  <NavIcon name={w.id} className="mt-0.5 h-[18px] w-[18px] shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{w.label}</span>
                    <span className="block text-xs leading-snug text-[var(--text-faint)]">
                      {w.blurb}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
