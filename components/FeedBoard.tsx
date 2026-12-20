'use client'

import { useEffect, useMemo, useState } from 'react'
import { relativeTime } from '@/lib/date'
import { hnHotScore } from '@/lib/feed/hn'
import {
  FEED_ENDPOINTS,
  REGIONS,
  SOURCES,
  SOURCE_LABEL,
  SOURCE_REGION,
  byNewest,
} from '@/lib/feed/sources'
import type { FeedItem, FeedRegion, FeedResponse, FeedSource } from '@/lib/feed/types'
import Chip from './ui/Chip'
import FeedCard from './FeedCard'

type Filter = 'all' | FeedSource
type RegionFilter = 'all' | FeedRegion
type SortMode = 'latest' | 'hot'
type Status = 'loading' | 'ready' | 'empty'

const REGION_LABEL: Record<FeedRegion, string> = {
  global: 'Global',
  india: 'India',
}

const TEXT_PREVIEW = 30

const CACHE_KEY = 'aeg.feedBoard.v1'
const CACHE_TTL_MS = 5 * 60 * 1000

const PRIORITY_SOURCES = new Set<FeedSource>(['openai', 'deepmind', 'huggingface', 'techcrunch', 'ars', 'verge'])

interface CachedFeed {
  items: FeedItem[]
  fetchedAt: string | null
  savedAt: number
}

function readCache(): CachedFeed | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedFeed
    if (!Array.isArray(parsed.items) || typeof parsed.savedAt !== 'number') return null
    return parsed
  } catch {
    return null
  }
}

function writeCache(items: FeedItem[], fetchedAt: string | null): void {
  try {
    const payload: CachedFeed = { items, fetchedAt, savedAt: Date.now() }
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota or private-browsing failures.
  }
}

function itemHotScore(item: FeedItem, nowMs: number): number {
  const stamp = item.published ?? item.date
  if (item.source === 'hn') {
    return hnHotScore(item.points ?? 25, stamp, nowMs) * 1.4
  }
  const ms = Date.parse(stamp)
  const ageHours = Number.isNaN(ms) ? 168 : Math.max(0, (nowMs - ms) / 3_600_000)
  const sourceWeight = PRIORITY_SOURCES.has(item.source) ? 14 : item.source === 'arxiv' ? 6 : 9
  return sourceWeight / Math.pow(ageHours + 2, 1.05)
}

/**
 * The Feed board: primary AI labs, breaking AI news, Hacker News hot threads,
 * arXiv papers, and Indian policy sources in one fast client-side load.
 *
 * Uses a stale-while-revalidate `sessionStorage` cache so returning to `/feed`
 * renders instantly with zero skeleton flash while fresh data loads quietly in
 * the background.
 */
export default function FeedBoard() {
  const [status, setStatus] = useState<Status>('loading')
  const [items, setItems] = useState<FeedItem[]>([])
  const [fetchedAt, setFetchedAt] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [region, setRegion] = useState<RegionFilter>('all')
  const [sortMode, setSortMode] = useState<SortMode>('latest')
  const [refreshing, setRefreshing] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    const isManual = refreshTick > 0
    const cached = isManual ? null : readCache()
    const isFresh = Boolean(
      cached && cached.items.length > 0 && Date.now() - cached.savedAt < CACHE_TTL_MS,
    )

    if (cached && cached.items.length > 0) {
      Promise.resolve().then(() => {
        if (cancelled) return
        setItems(cached.items)
        setFetchedAt(cached.fetchedAt)
        setStatus('ready')
      })
    }

    if (isFresh) {
      return () => {
        cancelled = true
      }
    }

    const load = async () => {
      const settled = await Promise.allSettled(
        FEED_ENDPOINTS.map((e) => fetch(e).then((r) => r.json() as Promise<FeedResponse>)),
      )
      if (cancelled) return

      const ok = settled
        .filter((r): r is PromiseFulfilledResult<FeedResponse> => r.status === 'fulfilled')
        .map((r) => r.value)

      const merged = ok.flatMap((r) => r.items ?? []).sort(byNewest)
      const latestFetchedAt = ok.map((r) => r.fetchedAt).sort().at(-1) ?? null

      if (merged.length > 0) {
        writeCache(merged, latestFetchedAt)
        setFetchedAt(latestFetchedAt)
        setItems(merged)
        setStatus('ready')
      } else if (isManual) {
        setStatus((prev) => (prev === 'ready' ? 'ready' : 'empty'))
      } else {
        setFetchedAt(latestFetchedAt)
        setItems([])
        setStatus('empty')
      }
      setRefreshing(false)
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [refreshTick])

  const regionCounts = useMemo(() => {
    const by = new Map<FeedRegion, number>()
    for (const i of items) by.set(i.region, (by.get(i.region) ?? 0) + 1)
    return by
  }, [items])

  const inRegion = useMemo(
    () => (region === 'all' ? items : items.filter((i) => i.region === region)),
    [items, region],
  )

  const counts = useMemo(() => {
    const by = new Map<FeedSource, number>()
    for (const i of inRegion) by.set(i.source, (by.get(i.source) ?? 0) + 1)
    return by
  }, [inRegion])

  const visible = useMemo(() => {
    const filtered = filter === 'all' ? inRegion : inRegion.filter((i) => i.source === filter)
    if (sortMode === 'latest') return filtered
    const refMs = fetchedAt ? Date.parse(fetchedAt) : 0
    return [...filtered].sort((a, b) => itemHotScore(b, refMs) - itemHotScore(a, refMs))
  }, [inRegion, filter, sortMode, fetchedAt])

  const selectRegion = (next: RegionFilter) => {
    setRegion(next)
    if (next !== 'all' && filter !== 'all' && SOURCE_REGION[filter] !== next) setFilter('all')
  }

  const withImages = visible.filter((i) => i.image)
  const allTextOnly = visible.filter((i) => !i.image)
  const textOnly = filter === 'all' ? allTextOnly.slice(0, TEXT_PREVIEW) : allTextOnly

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div role="group" aria-label="Region" className="flex min-w-0 flex-wrap items-center gap-2">
            <FilterChip active={region === 'all'} onClick={() => selectRegion('all')} count={items.length}>
              All regions
            </FilterChip>
            {REGIONS.map((r) => (
              <FilterChip
                key={r.id}
                active={region === r.id}
                onClick={() => selectRegion(r.id)}
                count={regionCounts.get(r.id) ?? 0}
              >
                {r.label}
              </FilterChip>
            ))}
          </div>

          <div role="group" aria-label="Sort" className="flex flex-wrap items-center gap-1.5">
            <Chip pressed={sortMode === 'latest'} onClick={() => setSortMode('latest')}>
              Latest
            </Chip>
            <Chip pressed={sortMode === 'hot'} onClick={() => setSortMode('hot')}>
              Hot
            </Chip>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            {fetchedAt ? (
              <span className="readout text-[var(--text-muted)]">
                refreshed {relativeTime(fetchedAt)}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setRefreshing(true)
                setRefreshTick((n) => n + 1)
              }}
              disabled={refreshing}
              className="readout min-h-11 cursor-pointer px-2 text-[var(--accent)] hover:underline disabled:cursor-default disabled:opacity-50"
            >
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>

        <div role="group" aria-label="Source" className="flex min-w-0 flex-wrap items-center gap-2">
          <FilterChip
            active={filter === 'all'}
            onClick={() => setFilter('all')}
            count={inRegion.length}
          >
            Everything
          </FilterChip>
          {SOURCES.map((s) => (
            <FilterChip
              key={s.id}
              active={filter === s.id}
              onClick={() => setFilter(s.id)}
              count={counts.get(s.id) ?? 0}
            >
              {s.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {status === 'loading' ? (
        <SkeletonWall />
      ) : status === 'empty' ? (
        <p className="panel p-4 text-sm text-[var(--text-muted)]">
          Every feed is unavailable right now. The curated Reading list is the one that matters
          anyway — this page is only for what landed after it was written.
        </p>
      ) : (
        <>
          {withImages.length > 0 ? (
            <section className="flex min-w-0 flex-col gap-3">
              <h2 className="eyebrow">Headlines</h2>
              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                {withImages.map((item, n) => (
                  <FeedCard key={item.id} item={item} priority={n < 2} />
                ))}
              </div>
            </section>
          ) : null}

          {textOnly.length > 0 ? (
            <section className="flex min-w-0 flex-col gap-3">
              <h2 className="eyebrow">
                {sortMode === 'hot' ? 'Hot AI releases & threads' : 'Text only'}
              </h2>
              <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
                {textOnly.map((item) => (
                  <TextCard key={item.id} item={item} />
                ))}
              </div>
              {textOnly.length < allTextOnly.length ? (
                <p className="readout text-[var(--text-muted)]">
                  showing {textOnly.length} of {allTextOnly.length} — filter by source for the rest
                </p>
              ) : null}
            </section>
          ) : null}

          {visible.length === 0 ? (
            <p className="panel p-4 text-sm text-[var(--text-muted)]">
              Nothing from {filter === 'all' ? 'any source' : SOURCE_LABEL[filter]}
              {region === 'all' ? '' : ` in ${REGION_LABEL[region]}`} in the current window.
            </p>
          ) : null}
        </>
      )}
    </div>
  )
}

function TextCard({ item }: { item: FeedItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="panel card flex min-w-0 flex-col gap-1.5 border-l-2 border-l-[var(--accent-line)] p-4"
    >
      <span className="eyebrow">{SOURCE_LABEL[item.source]}</span>
      <span className="min-w-0 text-sm font-medium">{item.title}</span>
      {item.meta ? (
        <span className="min-w-0 truncate text-xs text-[var(--text-muted)]">{item.meta}</span>
      ) : null}
      <span className="readout text-[var(--text-muted)]">
        {relativeTime(item.published ?? item.date)}
      </span>
    </a>
  )
}

function FilterChip({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean
  count: number
  onClick: () => void
  children: string
}) {
  return (
    <Chip pressed={active} onClick={onClick}>
      <span className="truncate">{children}</span>
      <span className="readout shrink-0 text-[var(--text-faint)]">{count}</span>
    </Chip>
  )
}

function SkeletonWall() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
      <span className="sr-only" role="status">
        Loading the feed
      </span>
      {[0, 1, 2, 3].map((n) => (
        <div key={n} aria-hidden="true" className="panel flex min-w-0 flex-col overflow-hidden">
          <div className="aspect-[16/9] w-full bg-[var(--track)]" />
          <div className="flex flex-col gap-2 p-4">
            <div className="h-3 w-24 rounded-full bg-[var(--track)]" />
            <div className="h-4 w-full rounded-full bg-[var(--track)]" />
            <div className="h-4 w-2/3 rounded-full bg-[var(--track)]" />
          </div>
        </div>
      ))}
    </div>
  )
}
