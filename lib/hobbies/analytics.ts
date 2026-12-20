import { addDays } from '@/lib/date'
import type { HobbyEntries, HobbyItem, HobbyStatus } from './types'

/**
 * Cycle a calendar day cell: unset -> tick (done) -> cross (missed) -> unset.
 */
export function cycleStatus(current: HobbyStatus | undefined): HobbyStatus | undefined {
  if (current === undefined) return 'tick'
  if (current === 'tick') return 'cross'
  return undefined
}

export interface StreakInfo {
  current: number
  best: number
}

/**
 * Compute current and best consecutive-day tick streaks for a single work.
 * If today is unset, the current streak still counts backwards from yesterday
 * so an ongoing habit doesn't drop to 0 before you check in today.
 * A 'cross' on today resets the current streak to 0.
 */
export function computeStreaks(
  workEntries: Record<string, HobbyStatus> | undefined,
  today: string,
): StreakInfo {
  if (!workEntries) return { current: 0, best: 0 }

  // Best streak across all recorded ticks
  const tickDates = Object.entries(workEntries)
    .filter(([, status]) => status === 'tick')
    .map(([date]) => date)
    .sort()

  let best = 0
  let run = 0
  let prev: string | null = null
  for (const date of tickDates) {
    if (prev !== null && addDays(prev, 1) === date) {
      run += 1
    } else {
      run = 1
    }
    if (run > best) best = run
    prev = date
  }

  // Current streak ending today (or yesterday when today is still unset)
  let current = 0
  const todayStatus = workEntries[today]
  if (todayStatus === 'cross') {
    current = 0
  } else {
    let cursor = todayStatus === 'tick' ? today : addDays(today, -1)
    while (workEntries[cursor] === 'tick') {
      current += 1
      cursor = addDays(cursor, -1)
    }
  }

  return { current, best }
}

export interface RecentDayCell {
  date: string
  status: HobbyStatus | undefined
}

export interface WorkStats {
  ticks: number
  crosses: number
  logged: number
  /** Completion percentage over logged days (ticks / (ticks + crosses)), 0 when none. */
  rate: number
  currentStreak: number
  bestStreak: number
  recent: RecentDayCell[]
}

export function rangeStartDates(
  rangeDays: number | 'all',
  items: HobbyItem[],
  entries: HobbyEntries,
  today: string,
): string[] {
  if (rangeDays !== 'all') {
    const dates: string[] = []
    for (let i = rangeDays - 1; i >= 0; i -= 1) {
      dates.push(addDays(today, -i))
    }
    return dates
  }

  // 'all': start from earliest logged entry or earliest createdAt (capped at 365 days for readability)
  let earliest: string | null = null
  for (const item of items) {
    if (item.createdAt && (earliest === null || item.createdAt < earliest)) {
      earliest = item.createdAt
    }
    const map = entries[item.id]
    if (!map) continue
    for (const date of Object.keys(map)) {
      if (earliest === null || date < earliest) earliest = date
    }
  }
  const minAllowed = addDays(today, -364)
  if (!earliest || earliest > today) return [today]
  const start = earliest < minAllowed ? minAllowed : earliest
  const dates: string[] = []
  let cursor = start
  while (cursor <= today) {
    dates.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return dates
}

export function computeWorkStats(
  item: HobbyItem,
  workEntries: Record<string, HobbyStatus> | undefined,
  dates: string[],
  today: string,
  recentDays = 14,
): WorkStats {
  let ticks = 0
  let crosses = 0
  if (workEntries) {
    for (const date of dates) {
      const s = workEntries[date]
      if (s === 'tick') ticks += 1
      else if (s === 'cross') crosses += 1
    }
  }
  const logged = ticks + crosses
  const rate = logged > 0 ? Math.round((ticks / logged) * 100) : 0
  const { current, best } = computeStreaks(workEntries, today)

  const recent: RecentDayCell[] = []
  for (let i = recentDays - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i)
    recent.push({ date, status: workEntries?.[date] })
  }

  return { ticks, crosses, logged, rate, currentStreak: current, bestStreak: best, recent }
}

export interface DailyPoint {
  date: string
  ticks: number
  crosses: number
}

export interface HeatmapCell {
  date: string
  ticks: number
  crosses: number
  /** 0 = nothing, 1..4 = intensity bucket based on completion rate/count. */
  level: 0 | 1 | 2 | 3 | 4
}

export interface OverviewStats {
  totalWorks: number
  ticks: number
  crosses: number
  logged: number
  rate: number
  bestStreak: number
  activeStreaks: number
  daily: DailyPoint[]
  heatmap: HeatmapCell[]
  perWork: Array<{ item: HobbyItem; stats: WorkStats }>
}

export function computeOverviewStats(
  items: HobbyItem[],
  entries: HobbyEntries,
  rangeDays: number | 'all',
  today: string,
): OverviewStats {
  const dates = rangeStartDates(rangeDays, items, entries, today)
  const perWork = items.map((item) => ({
    item,
    stats: computeWorkStats(item, entries[item.id], dates, today, 14),
  }))

  let ticks = 0
  let crosses = 0
  let bestStreak = 0
  let activeStreaks = 0

  for (const w of perWork) {
    ticks += w.stats.ticks
    crosses += w.stats.crosses
    if (w.stats.bestStreak > bestStreak) bestStreak = w.stats.bestStreak
    if (w.stats.currentStreak > 0) activeStreaks += 1
  }

  const logged = ticks + crosses
  const rate = logged > 0 ? Math.round((ticks / logged) * 100) : 0

  const daily: DailyPoint[] = dates.map((date) => {
    let dayTicks = 0
    let dayCrosses = 0
    for (const item of items) {
      const s = entries[item.id]?.[date]
      if (s === 'tick') dayTicks += 1
      else if (s === 'cross') dayCrosses += 1
    }
    return { date, ticks: dayTicks, crosses: dayCrosses }
  })

  // 12-week (84-day) heatmap ending today
  const heatmap: HeatmapCell[] = []
  for (let i = 83; i >= 0; i -= 1) {
    const date = addDays(today, -i)
    let dayTicks = 0
    let dayCrosses = 0
    for (const item of items) {
      const s = entries[item.id]?.[date]
      if (s === 'tick') dayTicks += 1
      else if (s === 'cross') dayCrosses += 1
    }
    let level: 0 | 1 | 2 | 3 | 4 = 0
    if (dayTicks > 0 && items.length > 0) {
      const ratio = dayTicks / items.length
      if (ratio >= 0.85) level = 4
      else if (ratio >= 0.55) level = 3
      else if (ratio >= 0.3) level = 2
      else level = 1
    }
    heatmap.push({ date, ticks: dayTicks, crosses: dayCrosses, level })
  }

  return {
    totalWorks: items.length,
    ticks,
    crosses,
    logged,
    rate,
    bestStreak,
    activeStreaks,
    daily,
    heatmap,
    perWork,
  }
}

export interface MonthCell {
  /** 'YYYY-MM-DD' or null for leading/trailing padding cells. */
  date: string | null
  day: number | null
}

/**
 * Build a Monday-first calendar grid for the given year and 0-indexed month (0 = Jan, 11 = Dec).
 */
export function buildMonthGrid(year: number, month: number): MonthCell[] {
  const first = new Date(Date.UTC(year, month, 1))
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const leadingBlanks = (first.getUTCDay() + 6) % 7

  const cells: MonthCell[] = []
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push({ date: null, day: null })
  }
  const mm = String(month + 1).padStart(2, '0')
  for (let d = 1; d <= daysInMonth; d += 1) {
    const dd = String(d).padStart(2, '0')
    cells.push({ date: `${year}-${mm}-${dd}`, day: d })
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null })
  }
  return cells
}

export function monthLabel(year: number, month: number): string {
  return new Date(Date.UTC(year, month, 1)).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function countMonthEntries(
  workEntries: Record<string, HobbyStatus> | undefined,
  year: number,
  month: number,
): { ticks: number; crosses: number; rate: number } {
  if (!workEntries) return { ticks: 0, crosses: 0, rate: 0 }
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`
  let ticks = 0
  let crosses = 0
  for (const [date, status] of Object.entries(workEntries)) {
    if (!date.startsWith(prefix)) continue
    if (status === 'tick') ticks += 1
    else if (status === 'cross') crosses += 1
  }
  const logged = ticks + crosses
  const rate = logged > 0 ? Math.round((ticks / logged) * 100) : 0
  return { ticks, crosses, rate }
}
