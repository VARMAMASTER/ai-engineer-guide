import { NextResponse } from 'next/server'
import {
  ARS_URL,
  DEEPMIND_URL,
  HUGGINGFACE_URL,
  INDIAN_EXPRESS_URL,
  MEDIANAMA_URL,
  OPENAI_URL,
  TECHCRUNCH_AI_URL,
  VERGE_URL,
  mergeNews,
  parseArs,
  parseDeepMind,
  parseHuggingFace,
  parseIndianExpress,
  parseMedianama,
  parseOpenAi,
  parseTechCrunch,
  parseVerge,
} from '@/lib/feed/news'
import type { FeedItem, FeedResponse } from '@/lib/feed/types'

const REVALIDATE_SECONDS = 1800
const CACHE_CONTROL = `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600`
const TIMEOUT_MS = 4000

async function load(url: string, parse: (xml: string) => FeedItem[]): Promise<FeedItem[]> {
  const res = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      'User-Agent': 'ai-engineer-guide/1.0 (+feed reader)',
      Accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8',
    },
  })
  if (!res.ok) throw new Error(`${url} responded ${res.status}`)
  return parse(await res.text())
}

export async function GET() {
  const fetchedAt = new Date().toISOString()

  const sources = [
    { name: 'openai', url: OPENAI_URL, parse: parseOpenAi },
    { name: 'deepmind', url: DEEPMIND_URL, parse: parseDeepMind },
    { name: 'huggingface', url: HUGGINGFACE_URL, parse: parseHuggingFace },
    { name: 'techcrunch', url: TECHCRUNCH_AI_URL, parse: parseTechCrunch },
    { name: 'ars', url: ARS_URL, parse: parseArs },
    { name: 'verge', url: VERGE_URL, parse: parseVerge },
    { name: 'medianama', url: MEDIANAMA_URL, parse: parseMedianama },
    { name: 'indianexpress', url: INDIAN_EXPRESS_URL, parse: parseIndianExpress },
  ] as const

  const settled = await Promise.allSettled(sources.map((s) => load(s.url, s.parse)))

  settled.forEach((result, i) => {
    if (result.status === 'rejected') {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason)
      console.warn(`[feed/news] source "${sources[i].name}" failed: ${reason}`)
    } else if (result.value.length === 0) {
      console.warn(`[feed/news] source "${sources[i].name}" parsed 0 items`)
    }
  })

  const lists = settled
    .filter((r): r is PromiseFulfilledResult<FeedItem[]> => r.status === 'fulfilled')
    .map((r) => r.value)

  if (lists.length === 0) {
    return NextResponse.json(
      { items: [], error: 'unavailable', fetchedAt } satisfies FeedResponse,
      { headers: { 'Cache-Control': CACHE_CONTROL } },
    )
  }

  const body: FeedResponse = { items: mergeNews(lists), fetchedAt }
  return NextResponse.json(body, { headers: { 'Cache-Control': CACHE_CONTROL } })
}
