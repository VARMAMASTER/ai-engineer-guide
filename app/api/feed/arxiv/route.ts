import { NextResponse } from 'next/server'
import { ARXIV_URL, parseArxiv } from '@/lib/feed/arxiv'
import { todayIso } from '@/lib/date'
import type { FeedResponse } from '@/lib/feed/types'

const REVALIDATE_SECONDS = 3600
const CACHE_CONTROL = `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=7200`
const TIMEOUT_MS = 4500

export async function GET() {
  const fetchedAt = new Date().toISOString()
  try {
    const res = await fetch(ARXIV_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(`arxiv responded ${res.status}`)
    const body: FeedResponse = { items: parseArxiv(await res.text(), todayIso()), fetchedAt }
    return NextResponse.json(body, { headers: { 'Cache-Control': CACHE_CONTROL } })
  } catch {
    return NextResponse.json(
      { items: [], error: 'unavailable', fetchedAt } satisfies FeedResponse,
      { headers: { 'Cache-Control': CACHE_CONTROL } },
    )
  }
}
