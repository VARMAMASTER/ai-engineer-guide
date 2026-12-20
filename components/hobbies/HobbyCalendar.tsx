'use client'

import { useState } from 'react'
import { todayIso } from '@/lib/date'
import {
  buildMonthGrid,
  computeStreaks,
  countMonthEntries,
  monthLabel,
} from '@/lib/hobbies/analytics'
import { useHobbies } from '@/lib/hobbies/store'
import type { HobbyItem, HobbyStatus } from '@/lib/hobbies/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Stat from '@/components/ui/Stat'
import Tag from '@/components/ui/Tag'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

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

function dayAriaLabel(date: string, status: HobbyStatus | undefined, isToday: boolean): string {
  const todayTag = isToday ? ' (today)' : ''
  if (status === 'tick') return `${date}${todayTag}: done — click to mark missed`
  if (status === 'cross') return `${date}${todayTag}: missed — click to clear`
  return `${date}${todayTag}: unmarked — click to mark done`
}

interface HobbyCalendarProps {
  item: HobbyItem
  onBack: () => void
  onDeleted: () => void
}

export default function HobbyCalendar({ item, onBack, onDeleted }: HobbyCalendarProps) {
  const entries = useHobbies((s) => s.entries[item.id])
  const setEntry = useHobbies((s) => s.setEntry)
  const cycleEntry = useHobbies((s) => s.cycleEntry)
  const updateWork = useHobbies((s) => s.updateWork)
  const removeWork = useHobbies((s) => s.removeWork)

  const today = todayIso()
  const [todayYear, todayMonth] = today.split('-').map(Number)
  const [viewYear, setViewYear] = useState(todayYear)
  const [viewMonth, setViewMonth] = useState(todayMonth - 1)

  const [editing, setEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(item.title)
  const [draftCategory, setDraftCategory] = useState(item.category ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const cells = buildMonthGrid(viewYear, viewMonth)
  const monthStats = countMonthEntries(entries, viewYear, viewMonth)
  const streaks = computeStreaks(entries, today)
  const todayStatus = entries?.[today]

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  function goToday() {
    setViewYear(todayYear)
    setViewMonth(todayMonth - 1)
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!draftTitle.trim()) return
    updateWork(item.id, { title: draftTitle, category: draftCategory })
    setEditing(false)
  }

  function handleDelete() {
    removeWork(item.id)
    onDeleted()
  }

  return (
    <div className="flex flex-col gap-6" data-testid="hobby-calendar-view">
      <div className="flex flex-col gap-3">
        <div>
          <Button variant="quiet" onClick={onBack} data-testid="back-to-works">
            ← Back to works
          </Button>
        </div>

        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words">{item.title}</h1>
              {item.category ? <Tag variant="accent">{item.category}</Tag> : null}
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              Tap any day to cycle: unmarked → ✓ done → ✕ missed → unmarked.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="quiet"
              onClick={() => {
                setDraftTitle(item.title)
                setDraftCategory(item.category ?? '')
                setEditing((v) => !v)
                setConfirmDelete(false)
              }}
            >
              {editing ? 'Cancel' : 'Edit'}
            </Button>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <Button variant="danger" onClick={handleDelete} data-testid="confirm-delete-work">
                  Delete
                </Button>
                <Button variant="quiet" onClick={() => setConfirmDelete(false)}>
                  Keep
                </Button>
              </div>
            ) : (
              <Button
                variant="quiet"
                onClick={() => setConfirmDelete(true)}
                data-testid="delete-work-btn"
              >
                Delete
              </Button>
            )}
          </div>
        </header>

        {editing ? (
          <form
            onSubmit={handleSaveEdit}
            className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-end"
          >
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
              <span className="eyebrow">Work name</span>
              <Input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                maxLength={80}
                required
              />
            </label>
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm sm:max-w-[14rem]">
              <span className="eyebrow">Category</span>
              <Input
                value={draftCategory}
                onChange={(e) => setDraftCategory(e.target.value)}
                placeholder="Health, Reading, Music…"
                maxLength={32}
              />
            </label>
            <Button type="submit" variant="accent">
              Save
            </Button>
          </form>
        ) : null}
      </div>

      {/* Quick today actions */}
      <section className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-col gap-0.5">
          <span className="eyebrow">Today · {today}</span>
          <span className="text-sm text-[var(--text-muted)]">
            {todayStatus === 'tick'
              ? 'Marked done for today'
              : todayStatus === 'cross'
                ? 'Marked missed for today'
                : 'Not marked yet'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEntry(item.id, today, 'tick')}
            aria-pressed={todayStatus === 'tick'}
            data-testid="today-tick-btn"
            className="btn btn-quiet min-h-10 gap-1.5"
            style={
              todayStatus === 'tick'
                ? {
                    borderColor: 'var(--positive)',
                    color: 'var(--positive)',
                    background: 'color-mix(in srgb, var(--positive) 14%, transparent)',
                  }
                : undefined
            }
          >
            <CheckIcon className="h-4 w-4" />
            <span>Done</span>
          </button>
          <button
            type="button"
            onClick={() => setEntry(item.id, today, 'cross')}
            aria-pressed={todayStatus === 'cross'}
            data-testid="today-cross-btn"
            className="btn btn-quiet min-h-10 gap-1.5"
            style={
              todayStatus === 'cross'
                ? {
                    borderColor: 'var(--danger)',
                    color: 'var(--danger)',
                    background: 'color-mix(in srgb, var(--danger) 14%, transparent)',
                  }
                : undefined
            }
          >
            <CrossIcon className="h-4 w-4" />
            <span>Missed</span>
          </button>
          {todayStatus !== undefined ? (
            <Button variant="quiet" onClick={() => setEntry(item.id, today, undefined)}>
              Clear
            </Button>
          ) : null}
        </div>
      </section>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="panel p-4">
          <Stat label="Current streak" value={streaks.current} unit={streaks.current === 1 ? 'day' : 'days'} />
        </div>
        <div className="panel p-4">
          <Stat label="Best streak" value={streaks.best} unit={streaks.best === 1 ? 'day' : 'days'} />
        </div>
        <div className="panel p-4">
          <Stat label="This month" value={`${monthStats.ticks} / ${monthStats.crosses}`} unit="✓ / ✕" />
        </div>
        <div className="panel p-4">
          <Stat label="Month rate" value={`${monthStats.rate}%`} />
        </div>
      </div>

      {/* Month tick & cross calendar */}
      <section className="panel flex flex-col gap-4 p-4 md:p-5" aria-label="Habit calendar">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text)]" data-testid="calendar-month-label">
            {monthLabel(viewYear, viewMonth)}
          </h2>
          <div className="flex items-center gap-1.5">
            <Button variant="quiet" onClick={prevMonth} aria-label="Previous month">
              ←
            </Button>
            <Button variant="quiet" onClick={goToday}>
              Today
            </Button>
            <Button variant="quiet" onClick={nextMonth} aria-label="Next month">
              →
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="readout py-1 text-center text-[0.6875rem] text-[var(--text-faint)]"
            >
              {day}
            </div>
          ))}

          {cells.map((cell, idx) => {
            if (!cell.date || cell.day === null) {
              return <div key={`blank-${idx}`} className="aspect-square" aria-hidden="true" />
            }
            const status = entries?.[cell.date]
            const isToday = cell.date === today
            const isFuture = cell.date > today

            const bg =
              status === 'tick'
                ? 'color-mix(in srgb, var(--positive) 16%, var(--panel-solid))'
                : status === 'cross'
                  ? 'color-mix(in srgb, var(--danger) 16%, var(--panel-solid))'
                  : 'var(--panel-solid)'

            const borderColor =
              status === 'tick'
                ? 'var(--positive)'
                : status === 'cross'
                  ? 'var(--danger)'
                  : isToday
                    ? 'var(--accent)'
                    : 'var(--panel-border)'

            const glyphColor =
              status === 'tick'
                ? 'var(--positive)'
                : status === 'cross'
                  ? 'var(--danger)'
                  : 'var(--text-faint)'

            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => cycleEntry(item.id, cell.date!)}
                aria-label={dayAriaLabel(cell.date, status, isToday)}
                data-testid={`calendar-day-${cell.date}`}
                data-status={status ?? 'empty'}
                className="flex aspect-square min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] border p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                style={{
                  background: bg,
                  borderColor,
                  borderWidth: isToday ? '2px' : '1px',
                  opacity: isFuture && status === undefined ? 0.55 : 1,
                }}
              >
                <span
                  className="readout text-[0.7rem] leading-none sm:text-xs"
                  style={{
                    color: isToday ? 'var(--accent)' : 'var(--text-muted)',
                    fontWeight: isToday ? 600 : 400,
                  }}
                >
                  {cell.day}
                </span>
                <span className="flex h-4 w-4 items-center justify-center sm:h-5 sm:w-5" style={{ color: glyphColor }}>
                  {status === 'tick' ? (
                    <CheckIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  ) : status === 'cross' ? (
                    <CrossIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  ) : null}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-[var(--panel-border)] pt-3 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded border"
              style={{ borderColor: 'var(--positive)', color: 'var(--positive)' }}
            >
              <CheckIcon className="h-3 w-3" />
            </span>
            Done (tick)
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded border"
              style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
            >
              <CrossIcon className="h-3 w-3" />
            </span>
            Missed (cross)
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-flex h-4 w-4 rounded border"
              style={{ borderColor: 'var(--panel-border)', background: 'var(--panel-solid)' }}
            />
            Unmarked
          </span>
        </div>
      </section>
    </div>
  )
}
