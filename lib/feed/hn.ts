import { SOURCE_REGION } from './sources'
import type { FeedItem } from './types'

/**
 * High-signal AI search terms fired as SEPARATE Algolia requests and merged.
 *
 * Algolia's `query` parameter is free-text relevance search, not a boolean
 * query language: each term must be its own request. `typoTolerance=false`
 * keeps fuzzy matches out of the feed (which is also why `RAG` stays dropped —
 * it returns almost no clean hits with typo tolerance off).
 *
 * We query `/api/v1/search` (popularity/relevance-ranked within the last 7
 * days) instead of `search_by_date`, and rank merged hits by an HN-style
 * time-decayed hotness score so genuinely hot AI stories rise to the top.
 */
const TERMS = [
  'LLM',
  'OpenAI',
  'Anthropic',
  'Claude',
  'Gemini',
  'DeepSeek',
  'AI agents',
  'Hugging Face',
  'language model',
  'transformer',
]

const MAX_ITEMS = 40
const MIN_POINTS = 25
const WINDOW_DAYS = 7

// Matches the route's `revalidate: 1800` / `Cache-Control: s-maxage=1800`
// (30 minutes). Flooring `now` to this bucket keeps every request inside the
// same 30-minute window producing byte-identical cache keys for Next's Data
// Cache while staying much fresher than the previous 3-hour window.
export const CACHE_BUCKET_SECONDS = 1800

/** Floor `now` down to the start of its current `CACHE_BUCKET_SECONDS` window. */
function cacheBucketStart(now: Date): number {
  const nowSeconds = Math.floor(now.getTime() / 1000)
  return Math.floor(nowSeconds / CACHE_BUCKET_SECONDS) * CACHE_BUCKET_SECONDS
}

/** Build one Algolia search URL per term in {@link TERMS}, same filters on each. */
export function hnUrls(now: Date): string[] {
  const weekAgo = cacheBucketStart(now) - WINDOW_DAYS * 86_400
  return TERMS.map((term) => {
    const query = encodeURIComponent(term)
    return (
      `https://hn.algolia.com/api/v1/search?query=${query}&tags=story` +
      `&typoTolerance=false&numericFilters=points>${MIN_POINTS},created_at_i>${weekAgo}&hitsPerPage=${MAX_ITEMS}`
    )
  })
}

interface Hit {
  objectID?: string
  title?: string | null
  url?: string | null
  points?: number
  num_comments?: number
  created_at?: string
}

function hitsOf(payload: unknown): Hit[] {
  if (typeof payload !== 'object' || payload === null) return []
  const hits = (payload as { hits?: unknown }).hits
  return Array.isArray(hits) ? (hits as Hit[]) : []
}

/**
 * Time-decayed Hacker News hotness score: high points rise quickly, older
 * stories decay smoothly so yesterday's mega-thread doesn't pin forever.
 */
export function hnHotScore(points: number, createdAtIso: string, referenceMs: number): number {
  const createdMs = Date.parse(createdAtIso)
  const ageHours = Number.isNaN(createdMs) ? 168 : Math.max(0, (referenceMs - createdMs) / 3_600_000)
  return (Math.max(0, points) + 1) / Math.pow(ageHours + 2, 1.35)
}

function formatMeta(hit: Hit): string | undefined {
  const parts: string[] = []
  if (typeof hit.points === 'number') parts.push(`${hit.points} points`)
  if (typeof hit.num_comments === 'number' && hit.num_comments > 0) {
    parts.push(`${hit.num_comments} comments`)
  }
  return parts.length > 0 ? parts.join(' · ') : undefined
}

export function parseHn(payload: unknown): FeedItem[] {
  const items: FeedItem[] = []
  for (const raw of hitsOf(payload)) {
    const id = raw.objectID
    const title = raw.title
    const created = raw.created_at
    if (!id || !title || !created) continue
    const date = created.slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
    const parsedMs = Date.parse(created)
    const published = Number.isNaN(parsedMs) ? undefined : new Date(parsedMs).toISOString()
    items.push({
      id: `hn-${id}`,
      title,
      url: raw.url ?? `https://news.ycombinator.com/item?id=${id}`,
      source: 'hn',
      region: SOURCE_REGION.hn,
      date,
      published,
      points: typeof raw.points === 'number' ? raw.points : undefined,
      meta: formatMeta(raw),
    })
  }
  return items
}

/**
 * Merge the JSON payloads from the per-term Algolia requests: dedupe by
 * `objectID`, rank by time-decayed hotness score (points + recency), then cap
 * at {@link MAX_ITEMS}. When `referenceNow` is omitted, the newest `created_at`
 * across the hits is used so tests remain deterministic.
 */
export function mergeHnPayloads(payloads: unknown[], referenceNow?: Date): FeedItem[] {
  const byId = new Map<string, Hit>()
  for (const payload of payloads) {
    for (const hit of hitsOf(payload)) {
      if (!hit.objectID) continue
      const existing = byId.get(hit.objectID)
      if (!existing || (hit.points ?? 0) > (existing.points ?? 0)) {
        byId.set(hit.objectID, hit)
      }
    }
  }

  const hits = [...byId.values()]
  const referenceMs =
    referenceNow?.getTime() ??
    hits.reduce((max, h) => {
      const ms = h.created_at ? Date.parse(h.created_at) : NaN
      return Number.isNaN(ms) ? max : Math.max(max, ms)
    }, 0)

  const sorted = hits.sort((a, b) => {
    const scoreA = hnHotScore(a.points ?? 0, a.created_at ?? '', referenceMs)
    const scoreB = hnHotScore(b.points ?? 0, b.created_at ?? '', referenceMs)
    if (scoreB !== scoreA) return scoreB - scoreA
    return (b.created_at ?? '').localeCompare(a.created_at ?? '')
  })

  return parseHn({ hits: sorted }).slice(0, MAX_ITEMS)
}
