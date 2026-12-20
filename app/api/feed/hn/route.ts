import { NextResponse } from 'next/server'
import { CACHE_BUCKET_SECONDS, hnUrls, mergeHnPayloads } from '@/lib/feed/hn'
import type { FeedResponse } from '@/lib/feed/types'

const CACHE_CONTROL = `public, s-maxage=${CACHE_BUCKET_SECONDS}, stale-while-revalidate=3600`
const TIMEOUT_MS = 4000

async function fetchTerm(url: string): Promise<unknown> {
  const res = await fetch(url, {
    next: { revalidate: CACHE_BUCKET_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`hn responded ${res.status}`)
  return res.json()
}

export async function GET() {
  const now = new Date()
  const fetchedAt = now.toISOString()

  const settled = await Promise.allSettled(hnUrls(now).map(fetchTerm))
  const payloads = settled
    .filter((r): r is PromiseFulfilledResult<unknown> => r.status === 'fulfilled')
    .map((r) => r.value)

  if (payloads.length === 0) {
    return NextResponse.json(
      { items: [], error: 'unavailable', fetchedAt } satisfies FeedResponse,
      { headers: { 'Cache-Control': CACHE_CONTROL } },
    )
  }

  const body: FeedResponse = { items: mergeHnPayloads(payloads, now), fetchedAt }
  return NextResponse.json(body, { headers: { 'Cache-Control': CACHE_CONTROL } })
}
