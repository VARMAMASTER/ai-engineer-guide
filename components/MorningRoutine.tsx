'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { todayIso } from '@/lib/date'
import { SOURCE_LABEL } from '@/lib/feed/sources'
import type { FeedItem, FeedResponse, FeedSource } from '@/lib/feed/types'
import { computeStreaks } from '@/lib/hobbies/analytics'
import { dailyAlgoFor, dailyPotdFor, MORNING_HABIT_IDS } from '@/lib/hobbies/morning'
import { useHobbies } from '@/lib/hobbies/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import DsaApproachPanel from './DsaApproachPanel'
import LeetCodeLink from './LeetCodeLink'
import Meter from './ui/Meter'
import Tag from './ui/Tag'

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

function QuickActions({
  habitId,
  label,
  today,
}: {
  habitId: string
  label: string
  today: string
}) {
  const status = useHobbies((s) => s.entries[habitId]?.[today])
  const setEntry = useHobbies((s) => s.setEntry)

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={() => setEntry(habitId, today, status === 'tick' ? undefined : 'tick')}
        aria-label={`Mark ${label} done today`}
        aria-pressed={status === 'tick'}
        data-testid={`morning-tick-${habitId}`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
        style={{
          borderColor: status === 'tick' ? 'var(--positive)' : 'var(--panel-border)',
          color: status === 'tick' ? 'var(--positive)' : 'var(--text-muted)',
          background:
            status === 'tick'
              ? 'color-mix(in srgb, var(--positive) 14%, var(--panel-solid))'
              : 'var(--panel-solid)',
        }}
      >
        <CheckIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => setEntry(habitId, today, status === 'cross' ? undefined : 'cross')}
        aria-label={`Mark ${label} missed today`}
        aria-pressed={status === 'cross'}
        data-testid={`morning-cross-${habitId}`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
        style={{
          borderColor: status === 'cross' ? 'var(--danger)' : 'var(--panel-border)',
          color: status === 'cross' ? 'var(--danger)' : 'var(--text-muted)',
          background:
            status === 'cross'
              ? 'color-mix(in srgb, var(--danger) 14%, var(--panel-solid))'
              : 'var(--panel-solid)',
        }}
      >
        <CrossIcon className="h-4 w-4" />
      </button>
    </div>
  )
}

const MORNING_NEWS_CACHE_KEY = 'aeg.morningNews.v1'
const MORNING_NEWS_TTL_MS = 15 * 60 * 1000
const LAB_PRIORITY: FeedSource[] = ['openai', 'deepmind', 'huggingface', 'techcrunch', 'ars', 'verge']

function readMorningNewsCache(): FeedItem[] | null {
  try {
    const raw = window.sessionStorage.getItem(MORNING_NEWS_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { items?: FeedItem[]; savedAt?: number }
    if (!Array.isArray(parsed.items) || typeof parsed.savedAt !== 'number') return null
    if (Date.now() - parsed.savedAt > MORNING_NEWS_TTL_MS) return null
    return parsed.items.length > 0 ? parsed.items : null
  } catch {
    return null
  }
}

function writeMorningNewsCache(items: FeedItem[]): void {
  try {
    window.sessionStorage.setItem(MORNING_NEWS_CACHE_KEY, JSON.stringify({ items, savedAt: Date.now() }))
  } catch {
    // Ignore storage errors.
  }
}

function pickHotHeadlines(newsItems: FeedItem[], hnItems: FeedItem[]): FeedItem[] {
  const topHn = hnItems.slice(0, 3)

  const pickedNews: FeedItem[] = []
  const seenSources = new Set<FeedSource>()
  const sortedNews = [...newsItems].sort((a, b) => {
    const pa = LAB_PRIORITY.indexOf(a.source)
    const pb = LAB_PRIORITY.indexOf(b.source)
    const wa = pa === -1 ? 99 : pa
    const wb = pb === -1 ? 99 : pb
    if (wa !== wb) return wa - wb
    return (b.published ?? b.date).localeCompare(a.published ?? a.date)
  })
  for (const item of sortedNews) {
    if (pickedNews.length >= 3) break
    if (seenSources.has(item.source)) continue
    seenSources.add(item.source)
    pickedNews.push(item)
  }

  return [...topHn, ...pickedNews].slice(0, 6)
}

function AiNewsBrief() {
  const [items, setItems] = useState<FeedItem[]>([])
  const [state, setState] = useState<'idle' | 'ready' | 'error'>('idle')

  useEffect(() => {
    if (state !== 'idle') return
    let cancelled = false

    const cached = readMorningNewsCache()
    if (cached) {
      Promise.resolve().then(() => {
        if (cancelled) return
        setItems(cached)
        setState('ready')
      })
      return () => {
        cancelled = true
      }
    }

    Promise.allSettled([
      fetch('/api/feed/news').then((r) => r.json() as Promise<FeedResponse>),
      fetch('/api/feed/hn').then((r) => r.json() as Promise<FeedResponse>),
    ])
      .then(([newsRes, hnRes]) => {
        if (cancelled) return
        const newsItems =
          newsRes.status === 'fulfilled' && Array.isArray(newsRes.value.items)
            ? newsRes.value.items
            : []
        const hnItems =
          hnRes.status === 'fulfilled' && Array.isArray(hnRes.value.items)
            ? hnRes.value.items
            : []
        const collected = pickHotHeadlines(newsItems, hnItems)
        if (collected.length === 0) {
          setState('error')
        } else {
          writeMorningNewsCache(collected)
          setItems(collected)
          setState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) setState('error')
      })

    return () => {
      cancelled = true
    }
  }, [state])

  return (
    <div
      data-testid="morning-news-panel"
      className="surface-solid flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3.5 text-sm"
    >
      {state === 'idle' ? (
        <p className="text-xs text-[var(--text-muted)]">Loading hot AI headlines…</p>
      ) : state === 'error' ? (
        <p className="text-xs text-[var(--text-muted)]">
          Headlines are unavailable right now.{' '}
          <Link href="/feed" className="text-[var(--accent)] hover:underline">
            Open AI Feed →
          </Link>
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-2 text-xs">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 leading-relaxed text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                  >
                    {item.title}
                  </a>
                  {item.points ? (
                    <span className="readout text-[11px] text-[var(--text-faint)]">
                      {item.meta ?? `${item.points} points`}
                    </span>
                  ) : null}
                </div>
                <Tag variant="outline" className="shrink-0">
                  {SOURCE_LABEL[item.source]}
                </Tag>
              </li>
            ))}
          </ul>
          <div className="border-t border-[var(--panel-border)] pt-2">
            <Link href="/feed" className="text-xs text-[var(--accent)] hover:underline">
              Read all hot news in AI Feed →
            </Link>
          </div>
        </>
      )}
    </div>
  )
}

export default function MorningRoutine() {
  const hydrated = useHydrated()
  const ensureMorningHabits = useHobbies((s) => s.ensureMorningHabits)
  const entries = useHobbies((s) => s.entries)
  const [today] = useState(todayIso)
  const [openKey, setOpenKey] = useState<'news' | 'potd' | 'algo' | null>(null)

  useEffect(() => {
    if (hydrated) ensureMorningHabits()
  }, [hydrated, ensureMorningHabits])

  if (!hydrated) {
    return (
      <section className="panel flex flex-col gap-3 p-4" aria-label="Morning routine">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow">Morning routine</span>
          <span className="readout text-xs text-[var(--text-faint)]">Loading…</span>
        </div>
      </section>
    )
  }

  const potd = dailyPotdFor(today)
  const algo = dailyAlgoFor(today)

  const newsStreak = computeStreaks(entries[MORNING_HABIT_IDS.aiNews], today).current
  const potdStreak = computeStreaks(entries[MORNING_HABIT_IDS.potd], today).current
  const algoStreak = computeStreaks(entries[MORNING_HABIT_IDS.dsaAlgo], today).current

  const doneCount = [
    entries[MORNING_HABIT_IDS.aiNews]?.[today],
    entries[MORNING_HABIT_IDS.potd]?.[today],
    entries[MORNING_HABIT_IDS.dsaAlgo]?.[today],
  ].filter((s) => s === 'tick').length

  const pct = Math.round((doneCount / 3) * 100)

  function toggleOpen(key: 'news' | 'potd' | 'algo') {
    setOpenKey((cur) => (cur === key ? null : key))
  }

  return (
    <section
      aria-label="Morning routine"
      data-testid="morning-routine"
      className="panel flex flex-col gap-4 p-4 md:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="eyebrow">Morning routine · {today}</span>
          <p className="readout text-sm text-[var(--text)]">
            <span style={{ color: doneCount === 3 ? 'var(--positive)' : 'var(--accent)' }}>
              {doneCount} / 3
            </span>{' '}
            daily habits done
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Link href="/hobbies" className="inline-flex min-h-11 items-center text-[var(--accent)] hover:underline">
            Works &amp; Calendar →
          </Link>
          <Link href="/hobbies-analytics" className="inline-flex min-h-11 items-center text-[var(--text-muted)] hover:text-[var(--text)] hover:underline">
            Analytics
          </Link>
        </div>
      </div>

      <Meter value={pct} label="Morning routine progress" showValue={false} />

      <div className="flex flex-col gap-3">
        <div className="surface-solid flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text)]">Read AI News</span>
                <Tag>{newsStreak}d streak</Tag>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={() => toggleOpen('news')}
                  aria-expanded={openKey === 'news'}
                  data-testid="toggle-morning-news"
                  className="inline-flex min-h-11 cursor-pointer items-center text-[var(--accent)] hover:underline"
                >
                  {openKey === 'news' ? 'Hide headlines' : 'Read top headlines'}
                </button>
                <Link href="/feed" className="inline-flex min-h-11 items-center hover:text-[var(--text)] hover:underline">
                  Full feed
                </Link>
                <Link
                  href={`/hobbies?work=${MORNING_HABIT_IDS.aiNews}`}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text)] hover:underline"
                >
                  Calendar
                </Link>
              </div>
            </div>
            <QuickActions habitId={MORNING_HABIT_IDS.aiNews} label="Read AI News" today={today} />
          </div>
          {openKey === 'news' ? <AiNewsBrief /> : null}
        </div>

        <div className="surface-solid flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text)]">POTD: {potd.name}</span>
                <Tag variant="outline">{potd.difficulty}</Tag>
                <LeetCodeLink number={potd.leetcodeNumber} url={potd.url} problemName={potd.name} />
                <Tag>{potdStreak}d streak</Tag>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={() => toggleOpen('potd')}
                  aria-expanded={openKey === 'potd'}
                  data-testid="toggle-morning-potd"
                  className="inline-flex min-h-11 cursor-pointer items-center text-[var(--accent)] hover:underline"
                >
                  {openKey === 'potd' ? 'Hide intuition & code' : 'Intuition, algorithm & code'}
                </button>
                <Link
                  href={`/hobbies?work=${MORNING_HABIT_IDS.potd}`}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text)] hover:underline"
                >
                  Calendar
                </Link>
              </div>
            </div>
            <QuickActions habitId={MORNING_HABIT_IDS.potd} label="Daily POTD" today={today} />
          </div>
          {openKey === 'potd' ? <DsaApproachPanel problem={potd} /> : null}
        </div>

        <div className="surface-solid flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text)]">Algo: {algo.name}</span>
                <Tag variant="accent">{algo.category}</Tag>
                <Tag>{algoStreak}d streak</Tag>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={() => toggleOpen('algo')}
                  aria-expanded={openKey === 'algo'}
                  data-testid="toggle-morning-algo"
                  className="inline-flex min-h-11 cursor-pointer items-center text-[var(--accent)] hover:underline"
                >
                  {openKey === 'algo' ? 'Hide intuition & code' : 'Intuition, steps & Python code'}
                </button>
                <Link
                  href={`/hobbies?work=${MORNING_HABIT_IDS.dsaAlgo}`}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text)] hover:underline"
                >
                  Calendar
                </Link>
              </div>
            </div>
            <QuickActions
              habitId={MORNING_HABIT_IDS.dsaAlgo}
              label="Famous DSA Algorithm"
              today={today}
            />
          </div>

          {openKey === 'algo' ? (
            <div
              data-testid={`morning-algo-${algo.id}`}
              className="flex min-w-0 flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--panel-solid)] p-3.5 text-sm"
            >
              <div className="flex min-w-0 flex-col gap-2 rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--surface)] p-3">
                <p className="eyebrow text-[var(--accent)]">Sample question</p>
                <p className="leading-relaxed text-[var(--text)]">{algo.sampleQuestion.prompt}</p>
                <p className="readout rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--panel-solid)] px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
                  Example: {algo.sampleQuestion.example}
                </p>
                <div className="flex flex-col gap-1">
                  <p className="eyebrow">How interviewers frame it</p>
                  <ul className="ml-4 flex list-disc flex-col gap-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {algo.sampleQuestion.framings.map((framing) => (
                      <li key={framing}>{framing}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--accent-line)] bg-[var(--accent-soft)] p-2.5">
                <p className="eyebrow text-[var(--accent)]">Intuition</p>
                <p className="leading-relaxed text-[var(--text)]">{algo.intuition}</p>
              </div>

              <div className="flex flex-col gap-1">
                <p className="eyebrow">When to use</p>
                <ul className="ml-4 flex list-disc flex-col gap-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  {algo.whenToUse.map((sig) => (
                    <li key={sig}>{sig}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-1">
                <p className="eyebrow">Algorithm steps</p>
                <ol className="ml-4 flex list-decimal flex-col gap-1 text-xs leading-relaxed text-[var(--text)]">
                  {algo.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <div className="rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-2.5">
                  <p className="eyebrow text-[var(--positive)]">Time complexity</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">{algo.time}</p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-2.5">
                  <p className="eyebrow text-[var(--accent)]">Space complexity</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">{algo.space}</p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <p className="eyebrow">Python implementation</p>
                <pre className="code-block overflow-x-auto text-xs leading-relaxed">
                  <code>{algo.code}</code>
                </pre>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
