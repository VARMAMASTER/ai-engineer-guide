'use client'

import Link from 'next/link'
import { useState } from 'react'
import { todayIso } from '@/lib/date'
import { computeOverviewStats } from '@/lib/hobbies/analytics'
import { useHobbies } from '@/lib/hobbies/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import EmptyState from '@/components/ui/EmptyState'
import Meter from '@/components/ui/Meter'
import Stat from '@/components/ui/Stat'
import Tag from '@/components/ui/Tag'

type RangeOption = 7 | 30 | 90 | 'all'

const RANGES: Array<{ value: RangeOption; label: string }> = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 'all', label: 'All time' },
]

const HEAT_BG: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'var(--track)',
  1: 'color-mix(in srgb, var(--positive) 25%, var(--panel-solid))',
  2: 'color-mix(in srgb, var(--positive) 48%, var(--panel-solid))',
  3: 'color-mix(in srgb, var(--positive) 72%, var(--panel-solid))',
  4: 'var(--positive)',
}

export default function HobbiesAnalytics() {
  const hydrated = useHydrated()
  const items = useHobbies((s) => s.items)
  const entries = useHobbies((s) => s.entries)
  const [range, setRange] = useState<RangeOption>(30)

  const today = todayIso()
  const overview = computeOverviewStats(items, entries, range, today)
  const maxDaily = Math.max(
    1,
    ...overview.daily.map((d) => d.ticks + d.crosses),
  )

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1>Analytics</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Track consistency, streaks, and tick vs cross totals across all your hobbies and habits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Time range">
          {RANGES.map((opt) => {
            const active = range === opt.value
            return (
              <button
                key={String(opt.value)}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(opt.value)}
                className="chip"
                data-active={active ? 'true' : 'false'}
                style={
                  active
                    ? {
                        background: 'var(--accent-soft)',
                        borderColor: 'var(--accent-line)',
                        color: 'var(--accent)',
                      }
                    : undefined
                }
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </header>

      {!hydrated ? (
        <div className="panel p-6 text-sm text-[var(--text-muted)]">Loading analytics…</div>
      ) : items.length === 0 ? (
        <div className="panel p-6">
          <EmptyState
            title="No hobbies to analyze yet"
            description="Add a work in the Works tab and tick off a few days to see your streaks and charts here."
            action={
              <Link href="/hobbies" className="btn btn-accent">
                Go to Works
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {/* KPI strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="panel p-4">
              <Stat label="Completion rate" value={`${overview.rate}%`} />
            </div>
            <div className="panel p-4">
              <Stat
                label="Ticks / Crosses"
                value={`${overview.ticks} / ${overview.crosses}`}
                unit="✓ / ✕"
              />
            </div>
            <div className="panel p-4">
              <Stat
                label="Active streaks"
                value={`${overview.activeStreaks} / ${overview.totalWorks}`}
              />
            </div>
            <div className="panel p-4">
              <Stat
                label="Best streak"
                value={overview.bestStreak}
                unit={overview.bestStreak === 1 ? 'day' : 'days'}
              />
            </div>
          </div>

          {/* Daily activity chart */}
          <section className="panel flex flex-col gap-3 p-4 md:p-5" aria-label="Daily ticks and crosses">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="eyebrow">Daily activity ({range === 'all' ? 'All time' : `Last ${range} days`})</h2>
              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{ background: 'var(--positive)' }}
                  />
                  Done
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{ background: 'var(--danger)' }}
                  />
                  Missed
                </span>
              </div>
            </div>

            <div className="flex h-36 items-end gap-[3px] overflow-x-auto pt-2" role="img" aria-label="Bar chart of daily completed ticks and missed crosses">
              {overview.daily.map((d) => {
                const tickPct = (d.ticks / maxDaily) * 100
                const crossPct = (d.crosses / maxDaily) * 100
                return (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.ticks} done, ${d.crosses} missed`}
                    className="flex h-full min-w-[6px] flex-1 flex-col justify-end overflow-hidden rounded-t-sm"
                    style={{ background: 'var(--track)' }}
                  >
                    {d.crosses > 0 ? (
                      <div
                        style={{
                          height: `${crossPct}%`,
                          background: 'var(--danger)',
                        }}
                      />
                    ) : null}
                    {d.ticks > 0 ? (
                      <div
                        style={{
                          height: `${tickPct}%`,
                          background: 'var(--positive)',
                        }}
                      />
                    ) : null}
                  </div>
                )
              })}
            </div>
            <div className="readout flex justify-between text-[0.6875rem] text-[var(--text-faint)]">
              <span>{overview.daily[0]?.date ?? ''}</span>
              <span>{overview.daily[overview.daily.length - 1]?.date ?? ''}</span>
            </div>
          </section>

          {/* 12-week heatmap */}
          <section className="panel flex flex-col gap-3 p-4 md:p-5" aria-label="12-week consistency heatmap">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="eyebrow">12-week consistency</h2>
              <div className="flex items-center gap-1 text-[0.6875rem] text-[var(--text-faint)]">
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className="inline-block h-3 w-3 rounded-[2px]"
                    style={{ background: HEAT_BG[lvl] }}
                    aria-hidden="true"
                  />
                ))}
                <span>More</span>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-1 sm:grid-cols-[repeat(21,minmax(0,1fr))] md:grid-cols-[repeat(28,minmax(0,1fr))]">
              {overview.heatmap.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}: ${cell.ticks} done, ${cell.crosses} missed`}
                  className="aspect-square rounded-[3px]"
                  style={{ background: HEAT_BG[cell.level] }}
                />
              ))}
            </div>
          </section>

          {/* Per-work breakdown */}
          <section className="panel flex flex-col gap-4 p-4 md:p-5" aria-label="Breakdown by work">
            <h2 className="eyebrow">By hobby / habit</h2>
            <ul className="flex flex-col gap-4">
              {overview.perWork.map(({ item, stats }) => (
                <li
                  key={item.id}
                  className="surface-solid flex flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/hobbies?work=${encodeURIComponent(item.id)}`}
                        className="font-semibold text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        {item.title}
                      </Link>
                      {item.category ? <Tag>{item.category}</Tag> : null}
                    </div>
                    <span className="readout text-xs text-[var(--text-muted)]">
                      {stats.ticks}✓ · {stats.crosses}✕ · {stats.currentStreak}d streak · best {stats.bestStreak}d
                    </span>
                  </div>

                  <Meter value={stats.rate} label={`${item.title} completion rate`} showValue />

                  <div className="flex flex-wrap items-center gap-1" aria-label={`Last 14 days for ${item.title}`}>
                    {stats.recent.map((day) => {
                      const bg =
                        day.status === 'tick'
                          ? 'var(--positive)'
                          : day.status === 'cross'
                            ? 'var(--danger)'
                            : 'var(--track)'
                      return (
                        <span
                          key={day.date}
                          title={`${day.date}: ${day.status ?? 'unmarked'}`}
                          className="inline-block h-3.5 w-3.5 rounded-[3px]"
                          style={{ background: bg }}
                        />
                      )
                    })}
                    <Link
                      href={`/hobbies?work=${encodeURIComponent(item.id)}`}
                      className="ml-auto text-xs text-[var(--accent)] hover:underline"
                    >
                      Open calendar →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
