'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import CourseProse from '@/components/CourseProse'
import type { CourseBlock } from '@/lib/courses/render'
import { safeGet, safeSet } from '@/lib/progress/storage'

const KEY = 'aeg.syl.rev.v1'
const listeners = new Set<() => void>()

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === KEY) onChange()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function useQuickRevision(): [boolean, () => void] {
  const quickRev = useSyncExternalStore(
    subscribe,
    () => safeGet(KEY) === '1',
    () => false,
  )

  const toggle = () => {
    safeSet(KEY, safeGet(KEY) === '1' ? '0' : '1')
    for (const fn of listeners) fn()
  }

  return [quickRev, toggle]
}

function QuickRevisionBar({
  active,
  onToggle,
}: {
  active: boolean
  onToggle: () => void
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        data-active={active ? 'true' : 'false'}
        data-testid="quick-rev-toggle"
        title="Show only TL;DR, key points and interview questions"
        className="chip"
      >
        Quick revision
      </button>
      <span className="text-xs text-[var(--text-muted)]">
        {active
          ? 'Showing TL;DR, key points, and interview questions only.'
          : 'Toggle to focus on TL;DR, key points, and interview questions.'}
      </span>
    </div>
  )
}

/**
 * Syllabus prose with the HTML's Quick Revision toggle: switches between the
 * full six-section article and TL;DR + Key points + Interview questions only.
 */
export default function QuickRevisionProse({
  blocks,
  className,
}: {
  blocks: CourseBlock[]
  className?: string
}) {
  const [quickRev, toggle] = useQuickRevision()

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <QuickRevisionBar active={quickRev} onToggle={toggle} />
      <CourseProse
        blocks={blocks}
        className={[className ?? '', quickRev ? 'quick-rev' : ''].filter(Boolean).join(' ')}
      />
    </div>
  )
}

/**
 * Wraps a group of topic articles (such as Module Notes) under a single shared
 * Quick Revision toggle bar.
 */
export function QuickRevisionScope({ children }: { children: ReactNode }) {
  const [quickRev, toggle] = useQuickRevision()

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <QuickRevisionBar active={quickRev} onToggle={toggle} />
      <div className={quickRev ? 'quick-rev flex min-w-0 flex-col gap-6' : 'flex min-w-0 flex-col gap-6'}>
        {children}
      </div>
    </div>
  )
}
