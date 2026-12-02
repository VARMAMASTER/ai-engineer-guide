/**
 * The adapter, and the ONLY file in `lib/agent/**` that knows where data lives.
 *
 * It calls Learn's own loader and Learn's own published summary, then hands
 * onward `AppSummary` and nothing else — so `observations.ts`, `readiness.ts`
 * and `brief.ts` can all be tested against fixture summaries with no database.
 *
 * Diet, Train and Ops were removed on 2026-12-02 when Unyfide became a
 * learning-only app; Learn is now the only source.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { addDays } from '@/lib/date'
import type { AppSummary } from '@/lib/summary'
import { learnSummary } from '@/lib/learn/summary'
import { loadLearnState } from '@/lib/learn/data'
import type { AppTimeline } from './types'

/**
 * Days of history the agent looks over.
 *
 * Two weeks: long enough that "flat for twelve days" and "six of the last
 * fourteen" are statements about a habit, short enough that it is still about
 * now.
 */
export const WINDOW_DAYS = 14

function windowDates(today: string): string[] {
  return Array.from({ length: WINDOW_DAYS }, (_, i) => addDays(today, i - (WINDOW_DAYS - 1)))
}

/** Build one app's timeline, or nothing at all if the app cannot be read. */
function timeline(
  appId: string,
  dates: string[],
  make: (date: string) => AppSummary | null,
): AppTimeline | null {
  const days: AppSummary[] = []
  for (const date of dates) {
    const summary = make(date)
    if (summary) days.push(summary)
  }
  if (days.length === 0) return null
  const first = days[0]
  return { appId, title: first.title, href: first.href, days }
}

export interface CollectResult {
  timelines: AppTimeline[]
  /** Apps that could not be read at all, by id, with why. Shown, never swallowed. */
  unavailable: { appId: string; reason: string }[]
}

/** Learn's fortnight, through the seam. A failure is reported, never swallowed. */
export async function collectTimelines(args: {
  supabase: SupabaseClient
  today: string
}): Promise<CollectResult> {
  const { supabase, today } = args
  const dates = windowDates(today)
  const timelines: AppTimeline[] = []
  const unavailable: { appId: string; reason: string }[] = []

  try {
    const state = await loadLearnState(supabase)
    const built = timeline('learn', dates, (date) =>
      learnSummary({ startDate: state.startDate, completed: state.completed, today: date }),
    )
    if (built) timelines.push(built)
  } catch (error) {
    unavailable.push({ appId: 'learn', reason: String(error).slice(0, 200) })
  }

  return { timelines, unavailable }
}
