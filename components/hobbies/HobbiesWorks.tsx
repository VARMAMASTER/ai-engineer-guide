'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { todayIso } from '@/lib/date'
import { computeStreaks, computeWorkStats, rangeStartDates } from '@/lib/hobbies/analytics'
import { useHobbies } from '@/lib/hobbies/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import Input from '@/components/ui/Input'
import Meter from '@/components/ui/Meter'
import Tag from '@/components/ui/Tag'
import HobbyCalendar from './HobbyCalendar'

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function CrossIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export default function HobbiesWorks() {
  const hydrated = useHydrated()
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedId = searchParams.get('work')

  const items = useHobbies((s) => s.items)
  const entries = useHobbies((s) => s.entries)
  const addWork = useHobbies((s) => s.addWork)
  const ensureMorningHabits = useHobbies((s) => s.ensureMorningHabits)
  const setEntry = useHobbies((s) => s.setEntry)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [showForm, setShowForm] = useState(false)

  const today = todayIso()
  const last30Dates = rangeStartDates(30, items, entries, today)
  const selectedItem = selectedId ? items.find((w) => w.id === selectedId) : undefined

  function openWork(id: string) {
    router.replace(`/hobbies?work=${encodeURIComponent(id)}`)
  }

  function closeWork() {
    router.replace('/hobbies')
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const created = addWork(title, category)
    if (!created) return
    setTitle('')
    setCategory('')
    setShowForm(false)
  }

  if (hydrated && selectedItem) {
    return (
      <HobbyCalendar
        item={selectedItem}
        onBack={closeWork}
        onDeleted={closeWork}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1>Works</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Add your hobbies or daily habits. Click any work to open its tick &amp; cross calendar.
          </p>
        </div>
        <Button
          variant="accent"
          onClick={() => setShowForm((v) => !v)}
          data-testid="toggle-add-work"
        >
          {showForm ? 'Close' : '+ Add work'}
        </Button>
      </header>

      {showForm ? (
        <form
          onSubmit={handleAdd}
          data-testid="add-work-form"
          className="panel flex flex-col gap-3 p-4 md:p-5 sm:flex-row sm:items-end"
        >
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            <span className="eyebrow">Work or habit name</span>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Guitar practice, Running, Sketching"
              maxLength={80}
              required
              autoFocus
              data-testid="add-work-title"
            />
          </label>
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm sm:max-w-[14rem]">
            <span className="eyebrow">Category (optional)</span>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Health, Music, Reading…"
              maxLength={32}
              data-testid="add-work-category"
            />
          </label>
          <Button type="submit" variant="accent" data-testid="add-work-submit">
            Add
          </Button>
        </form>
      ) : null}

      {!hydrated ? (
        <div className="panel p-6 text-sm text-[var(--text-muted)]">Loading works…</div>
      ) : items.length === 0 ? (
        <div className="panel p-6">
          <EmptyState
            title="No hobby works added yet"
            description="Add a hobby or daily habit to start ticking off your calendar and tracking streaks."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="accent" onClick={() => setShowForm(true)}>
                  + Add your first work
                </Button>
                <Button variant="quiet" onClick={() => ensureMorningHabits()}>
                  Add morning routine
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="hobbies-list">
          {items.map((item) => {
            const workEntries = entries[item.id]
            const todayStatus = workEntries?.[today]
            const streaks = computeStreaks(workEntries, today)
            const stats30 = computeWorkStats(item, workEntries, last30Dates, today, 7)

            return (
              <li
                key={item.id}
                className="panel flex flex-col justify-between gap-4 p-4 md:p-5"
                data-testid={`hobby-card-${item.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openWork(item.id)}
                    className="group flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                        {item.title}
                      </span>
                      {item.category ? <Tag>{item.category}</Tag> : null}
                    </div>
                    <span className="readout text-xs text-[var(--text-faint)]">
                      {streaks.current}d streak · {stats30.ticks}✓ / {stats30.crosses}✕ (30d)
                    </span>
                  </button>

                  {/* Quick today toggle */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setEntry(item.id, today, todayStatus === 'tick' ? undefined : 'tick')
                      }
                      aria-label={`Mark ${item.title} done today`}
                      aria-pressed={todayStatus === 'tick'}
                      data-testid={`quick-tick-${item.id}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
                      style={{
                        borderColor:
                          todayStatus === 'tick' ? 'var(--positive)' : 'var(--panel-border)',
                        color: todayStatus === 'tick' ? 'var(--positive)' : 'var(--text-muted)',
                        background:
                          todayStatus === 'tick'
                            ? 'color-mix(in srgb, var(--positive) 14%, var(--panel-solid))'
                            : 'var(--panel-solid)',
                      }}
                    >
                      <CheckIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEntry(item.id, today, todayStatus === 'cross' ? undefined : 'cross')
                      }
                      aria-label={`Mark ${item.title} missed today`}
                      aria-pressed={todayStatus === 'cross'}
                      data-testid={`quick-cross-${item.id}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
                      style={{
                        borderColor:
                          todayStatus === 'cross' ? 'var(--danger)' : 'var(--panel-border)',
                        color: todayStatus === 'cross' ? 'var(--danger)' : 'var(--text-muted)',
                        background:
                          todayStatus === 'cross'
                            ? 'color-mix(in srgb, var(--danger) 14%, var(--panel-solid))'
                            : 'var(--panel-solid)',
                      }}
                    >
                      <CrossIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 7-day strip + completion meter */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1" aria-label="Last 7 days">
                      {stats30.recent.map((day) => {
                        const color =
                          day.status === 'tick'
                            ? 'var(--positive)'
                            : day.status === 'cross'
                              ? 'var(--danger)'
                              : 'var(--track)'
                        return (
                          <span
                            key={day.date}
                            title={`${day.date}: ${day.status ?? 'unmarked'}`}
                            className="inline-flex h-5 w-5 items-center justify-center rounded border text-[0.625rem]"
                            style={{
                              borderColor:
                                day.status === undefined ? 'var(--panel-border)' : color,
                              background:
                                day.status === undefined
                                  ? 'transparent'
                                  : `color-mix(in srgb, ${color} 18%, transparent)`,
                              color,
                            }}
                          >
                            {day.status === 'tick' ? (
                              <CheckIcon className="h-3 w-3" />
                            ) : day.status === 'cross' ? (
                              <CrossIcon className="h-3 w-3" />
                            ) : null}
                          </span>
                        )
                      })}
                    </div>
                    <Button variant="quiet" onClick={() => openWork(item.id)}>
                      Calendar →
                    </Button>
                  </div>

                  <Meter
                    value={stats30.rate}
                    label={`${item.title} 30-day completion`}
                    showValue
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
