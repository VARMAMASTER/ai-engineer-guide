'use client'

import Link from 'next/link'
import { useState } from 'react'
import { diffDays, todayIso } from '@/lib/date'
import { computeStreaks } from '@/lib/hobbies/analytics'
import { MORNING_HABIT_IDS } from '@/lib/hobbies/morning'
import { useHobbies } from '@/lib/hobbies/store'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import Stat from './ui/Stat'

export default function DashboardOverview() {
  const hydrated = useHydrated()
  const [today] = useState(todayIso)
  const startDate = useProgress((s) => s.startDate)
  const completed = useProgress((s) => s.completed)
  const hours = useProgress((s) => s.hours)
  const items = useHobbies((s) => s.items)
  const entries = useHobbies((s) => s.entries)

  if (!hydrated) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Dashboard summary">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="panel h-24 animate-pulse p-4" />
        ))}
      </div>
    )
  }

  const rawDay = startDate ? diffDays(startDate, today) + 1 : 1
  const day = Math.min(180, Math.max(1, rawDay))
  const completedCount = Object.keys(completed).length
  const totalHours = Math.round(Object.values(hours).reduce((a, b) => a + b, 0) * 10) / 10

  const morningDone = [
    entries[MORNING_HABIT_IDS.aiNews]?.[today],
    entries[MORNING_HABIT_IDS.potd]?.[today],
    entries[MORNING_HABIT_IDS.dsaAlgo]?.[today],
  ].filter((s) => s === 'tick').length

  const activeStreaks = items.filter((w) => computeStreaks(entries[w.id], today).current > 0).length

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Dashboard summary">
        <Stat label="Morning routine" value={`${morningDone} / 3`} unit="today" />
        <Stat label="Active streaks" value={activeStreaks} unit={`${items.length} works`} />
        <Stat label="Plan day" value={startDate ? `${day} / 180` : 'Not set'} unit="6-month track" />
        <Stat label="Study logged" value={`${completedCount}`} unit={`${totalHours}h total`} />
      </div>

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <Link
          href="/today"
          className="panel card flex min-h-11 items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent-line)]"
        >
          <span>Today&apos;s plan</span>
          <span className="text-[var(--accent)]">→</span>
        </Link>
        <Link
          href="/feed"
          className="panel card flex min-h-11 items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent-line)]"
        >
          <span>Hot AI Feed</span>
          <span className="text-[var(--accent)]">→</span>
        </Link>
        <Link
          href="/hobbies"
          className="panel card flex min-h-11 items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent-line)]"
        >
          <span>Works &amp; Calendar</span>
          <span className="text-[var(--accent)]">→</span>
        </Link>
        <Link
          href="/hobbies-analytics"
          className="panel card flex min-h-11 items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent-line)]"
        >
          <span>Habit Analytics</span>
          <span className="text-[var(--accent)]">→</span>
        </Link>
      </div>
    </div>
  )
}
