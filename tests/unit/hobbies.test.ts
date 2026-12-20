import { beforeEach, describe, expect, it } from 'vitest'
import {
  buildMonthGrid,
  computeOverviewStats,
  computeStreaks,
  computeWorkStats,
  countMonthEntries,
  cycleStatus,
  rangeStartDates,
} from '@/lib/hobbies/analytics'
import { useHobbies } from '@/lib/hobbies/store'

describe('cycleStatus', () => {
  it('cycles unset -> tick -> cross -> unset', () => {
    expect(cycleStatus(undefined)).toBe('tick')
    expect(cycleStatus('tick')).toBe('cross')
    expect(cycleStatus('cross')).toBeUndefined()
  })
})

describe('computeStreaks', () => {
  it('returns zeroes when there are no entries', () => {
    expect(computeStreaks(undefined, '2026-12-20')).toEqual({ current: 0, best: 0 })
    expect(computeStreaks({}, '2026-12-20')).toEqual({ current: 0, best: 0 })
  })

  it('keeps the active streak alive if today is unmarked', () => {
    const entries = {
      '2026-12-17': 'tick' as const,
      '2026-12-18': 'tick' as const,
      '2026-12-19': 'tick' as const,
    }
    expect(computeStreaks(entries, '2026-12-20')).toEqual({ current: 3, best: 3 })
  })

  it('resets current streak to 0 when today is crossed', () => {
    const entries = {
      '2026-12-17': 'tick' as const,
      '2026-12-18': 'tick' as const,
      '2026-12-19': 'tick' as const,
      '2026-12-20': 'cross' as const,
    }
    expect(computeStreaks(entries, '2026-12-20')).toEqual({ current: 0, best: 3 })
  })

  it('tracks best streak separately from current streak', () => {
    const entries = {
      '2026-12-01': 'tick' as const,
      '2026-12-02': 'tick' as const,
      '2026-12-03': 'tick' as const,
      '2026-12-04': 'tick' as const,
      '2026-12-05': 'cross' as const,
      '2026-12-19': 'tick' as const,
      '2026-12-20': 'tick' as const,
    }
    expect(computeStreaks(entries, '2026-12-20')).toEqual({ current: 2, best: 4 })
  })
})

describe('calendar & analytics helpers', () => {
  it('builds a Monday-first padded month grid', () => {
    // December 2026 starts on Tuesday (index 1 in Mon..Sun) and has 31 days -> 35 cells.
    const grid = buildMonthGrid(2026, 11)
    expect(grid.length % 7).toBe(0)
    expect(grid[0]).toEqual({ date: null, day: null })
    expect(grid[1]).toEqual({ date: '2026-12-01', day: 1 })
    expect(grid[31]).toEqual({ date: '2026-12-31', day: 31 })
  })

  it('counts ticks, crosses, and rate for a specific month', () => {
    const entries = {
      '2026-11-30': 'tick' as const,
      '2026-12-01': 'tick' as const,
      '2026-12-02': 'tick' as const,
      '2026-12-03': 'cross' as const,
    }
    expect(countMonthEntries(entries, 2026, 11)).toEqual({ ticks: 2, crosses: 1, rate: 67 })
  })

  it('computes work and overview stats accurately', () => {
    const items = [
      { id: 'guitar', title: 'Guitar', category: 'Music', createdAt: '2026-12-15' },
      { id: 'run', title: 'Run', createdAt: '2026-12-15' },
    ]
    const entries = {
      guitar: {
        '2026-12-18': 'tick' as const,
        '2026-12-19': 'tick' as const,
        '2026-12-20': 'tick' as const,
      },
      run: {
        '2026-12-19': 'cross' as const,
        '2026-12-20': 'tick' as const,
      },
    }
    const dates = rangeStartDates(7, items, entries, '2026-12-20')
    expect(dates).toHaveLength(7)

    const guitarStats = computeWorkStats(items[0], entries.guitar, dates, '2026-12-20', 7)
    expect(guitarStats.ticks).toBe(3)
    expect(guitarStats.crosses).toBe(0)
    expect(guitarStats.rate).toBe(100)
    expect(guitarStats.currentStreak).toBe(3)

    const overview = computeOverviewStats(items, entries, 7, '2026-12-20')
    expect(overview.totalWorks).toBe(2)
    expect(overview.ticks).toBe(4)
    expect(overview.crosses).toBe(1)
    expect(overview.rate).toBe(80)
    expect(overview.bestStreak).toBe(3)
    expect(overview.activeStreaks).toBe(2)
    expect(overview.heatmap).toHaveLength(84)
  })
})

describe('useHobbies store', () => {
  beforeEach(() => {
    useHobbies.getState().reset()
  })

  it('adds, updates, cycles calendar entries, and removes works', () => {
    const created = useHobbies.getState().addWork('  Sketching  ', '  Art  ')
    expect(created).not.toBeNull()
    expect(created?.title).toBe('Sketching')
    expect(created?.category).toBe('Art')

    const id = created!.id
    useHobbies.getState().cycleEntry(id, '2026-12-20')
    expect(useHobbies.getState().entries[id]?.['2026-12-20']).toBe('tick')

    useHobbies.getState().cycleEntry(id, '2026-12-20')
    expect(useHobbies.getState().entries[id]?.['2026-12-20']).toBe('cross')

    useHobbies.getState().cycleEntry(id, '2026-12-20')
    expect(useHobbies.getState().entries[id]).toBeUndefined()

    useHobbies.getState().updateWork(id, { title: 'Watercolour' })
    expect(useHobbies.getState().items[0]?.title).toBe('Watercolour')

    useHobbies.getState().setEntry(id, '2026-12-20', 'tick')
    useHobbies.getState().removeWork(id)
    expect(useHobbies.getState().items).toHaveLength(0)
    expect(useHobbies.getState().entries[id]).toBeUndefined()
  })
})
