'use client'

import { useRouter } from 'next/navigation'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'

/**
 * One tap to finish a topic and move on: ticks it (never un-ticks it, unlike
 * the checkbox) and opens the next topic. Working through 1,273 topics is
 * mostly this button.
 */
export default function DoneAndNext({ itemId, nextHref, nextLabel }: { itemId: string; nextHref: string; nextLabel: string }) {
  const router = useRouter()
  const hydrated = useHydrated()
  const done = useProgress((s) => Boolean(s.completed[itemId]))
  const toggle = useProgress((s) => s.toggle)

  return (
    <button
      type="button"
      data-testid="done-and-next"
      className="btn btn-accent min-h-11 self-start"
      onClick={() => {
        if (!(hydrated && done)) toggle(itemId)
        router.push(nextHref)
      }}
      aria-label={`Mark done and go to the next topic, ${nextLabel}`}
    >
      {hydrated && done ? 'Next topic' : 'Done, next topic'} <span aria-hidden="true">→</span>
    </button>
  )
}
