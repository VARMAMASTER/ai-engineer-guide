'use client'

import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import Meter from '../ui/Meter'

/**
 * Topic progress for the syllabus. Same contract as `CourseProgress`: before
 * hydration every count is zero, never blank, so the server HTML and the first
 * client render agree and nothing jumps.
 */

function useDone(itemIds: string[]): number {
  const hydrated = useHydrated()
  const done = useProgress((s) => {
    let n = 0
    for (const id of itemIds) if (s.completed[id]) n += 1
    return n
  })
  return hydrated ? done : 0
}

export function TopicMeter({ itemIds, label }: { itemIds: string[]; label: string }) {
  const done = useDone(itemIds)
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Meter value={done} max={itemIds.length} label={label} />
      <p className="readout text-[var(--text-muted)]">
        {done} of {itemIds.length} topics done
      </p>
    </div>
  )
}

export function TopicCount({ itemIds, label }: { itemIds: string[]; label: string }) {
  const done = useDone(itemIds)
  const complete = itemIds.length > 0 && done === itemIds.length
  return (
    <span
      className="readout shrink-0 text-[var(--text-muted)]"
      data-complete={complete ? 'true' : 'false'}
      style={complete ? { color: 'var(--positive)' } : undefined}
    >
      <span className="sr-only">{label}: </span>
      {done}/{itemIds.length}
    </span>
  )
}
