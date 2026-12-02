import { describe, expect, it } from 'vitest'
import { THRESHOLDS, coverageOf, observe } from '@/lib/agent/observations'
import { timelineOf, TODAY } from './fixtures'

/**
 * The rules, tested as pure functions — which is the reason the rules/model
 * split exists in the first place. Every fact the brief can state is produced
 * here, so every fact the brief can state is asserted here.
 *
 * Unyfide is learning-only, so there is one rule: `learn-missed-days`.
 */

function ids(timelines: Parameters<typeof observe>[0]): string[] {
  return observe(timelines).map((o) => o.id)
}

describe('an app with no history is never judged', () => {
  it('says nothing about a study plan that has simply never been used', () => {
    // Fourteen idle days on a brand-new account means "new", not "slipping".
    // A brief that opened by telling a first-day user they had missed a
    // fortnight of study would be both wrong and cruel.
    expect(ids([timelineOf('learn', 'iiiiiiiiiiiiii')])).toEqual([])
  })

  it('needs the app to have been used on the minimum number of days first', () => {
    const justUnder = 'i'.repeat(11) + 'o'.repeat(THRESHOLDS.minActiveDaysToJudge - 1)
    const justOver = 'i'.repeat(11) + 'o'.repeat(THRESHOLDS.minActiveDaysToJudge)
    expect(ids([timelineOf('learn', justUnder)])).toEqual([])
    expect(ids([timelineOf('learn', justOver)])).toContain('learn-missed-days')
  })

  it('does not judge a fortnight that is one day repeated fourteen times', () => {
    // `hasVariation`: an app that cannot say it is empty must not be read as
    // fourteen days of history.
    expect(ids([timelineOf('learn', 'oooooooooooooo')])).toEqual([])
  })

  it('says nothing when there is no Learn timeline at all', () => {
    expect(observe([])).toEqual([])
    expect(ids([timelineOf('other', 'iiiiiooooooooo')])).toEqual([])
  })
})

describe('missed study days', () => {
  it('counts the days something was ticked off, out of the window', () => {
    const [observation] = observe([timelineOf('learn', 'iiiiiooooooooo')])
    expect(observation.id).toBe('learn-missed-days')
    expect(observation.apps).toEqual(['learn'])
    expect(observation.text).toBe('You ticked something off the study plan on 9 of the last 14 days.')
    expect(observation.figures).toEqual(['9', '14'])
  })

  it('counts a behind or attention day as a day something happened, not a missed one', () => {
    const [observation] = observe([timelineOf('learn', 'iiibbbaaaooooo')])
    expect(observation.figures).toEqual(['11', '14'])
  })

  it('stays quiet below the threshold — two missed days is weather', () => {
    const under = 'i'.repeat(THRESHOLDS.quietDaysWorthSaying - 1) + 'o'.repeat(12)
    expect(ids([timelineOf('learn', under)])).toEqual([])
  })

  it('speaks exactly at the threshold, as watch', () => {
    const at = 'i'.repeat(THRESHOLDS.quietDaysWorthSaying) + 'o'.repeat(14 - THRESHOLDS.quietDaysWorthSaying)
    const [observation] = observe([timelineOf('learn', at)])
    expect(observation.id).toBe('learn-missed-days')
    expect(observation.severity).toBe('watch')
  })

  it('escalates to act when half the window or more was missed', () => {
    expect(observe([timelineOf('learn', 'iiiiiiiooooooo')])[0].severity).toBe('act')
    expect(observe([timelineOf('learn', 'iiiiiiiiiooooo')])[0].severity).toBe('act')
    expect(observe([timelineOf('learn', 'iiiiiioooooooo')])[0].severity).toBe('watch')
  })

  it('uses the window it was given, not an assumed fortnight', () => {
    const [observation] = observe([timelineOf('learn', 'iiiioooooo')])
    expect(observation.text).toBe('You ticked something off the study plan on 6 of the last 10 days.')
    expect(observation.severity).toBe('watch')
  })
})

describe('every observation is self-describing', () => {
  it('lists in figures every number it states, so a model cannot smuggle one past', () => {
    const observations = observe([timelineOf('learn', 'iiiiiooooooooo')])
    expect(observations.length).toBeGreaterThan(0)
    for (const observation of observations) {
      const stated = (observation.text.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((f) =>
        f.replace(/,/g, ''),
      )
      for (const figure of stated) {
        expect(
          observation.figures.map((x) => x.replace(/,/g, '')),
          `${observation.id} states ${figure} but does not declare it`,
        ).toContain(figure)
      }
    }
  })

  it('never phrases the count as a cause or as advice to move the plan', () => {
    const [observation] = observe([timelineOf('learn', 'iiiiiiiiiooooo', { today: TODAY })])
    expect(observation.text).not.toMatch(/because|caus|leads to|reschedul|postpon|push back/i)
    expect(observation.text).not.toContain('undefined')
  })
})

describe('coverage', () => {
  it('reports the window and the active days per app', () => {
    expect(coverageOf([timelineOf('learn', 'iiiiiooooooooo')])).toEqual([
      { appId: 'learn', title: 'Learn', days: 14, activeDays: 9 },
    ])
  })
})
