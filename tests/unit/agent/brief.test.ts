import { describe, expect, it, vi } from 'vitest'
import { MIN_APPS_FOR_SYNTHESIS, buildBrief } from '@/lib/agent/brief'
import { MIN_ACTIVE_APPS, MIN_ACTIVE_DAYS, assessReadiness } from '@/lib/agent/readiness'
import { observe } from '@/lib/agent/observations'
import { buildPrompt } from '@/lib/agent/prompt'
import { verifySynthesis } from '@/lib/agent/verify'
import type { SynthesisOutcome } from '@/lib/agent/model'
import { timelineOf, TODAY } from './fixtures'

/**
 * The whole agent, end to end, with no database and no network — which is the
 * property the seam was built for.
 *
 * Unyfide is learning-only: `collect.ts` builds a single 'learn' timeline and
 * the only rule is `learn-missed-days`. The readiness gate needs
 * MIN_ACTIVE_APPS (1) app with history, so production briefs are
 * observations-only. The model is only bought when facts span
 * MIN_APPS_FOR_SYNTHESIS apps, so the synthesis paths below use a second,
 * rule-less fixture app ('notes') that production cannot supply today.
 */

const ok = (text: string) =>
  vi.fn(async (): Promise<SynthesisOutcome> => ({ ok: true, text, model: 'test/model' }))

/** Learn with half the fortnight missed (an 'act'), plus a used second app to pass the gate. */
function richTimelines() {
  return [
    timelineOf('learn', 'iiiiiiiooooooo'),
    timelineOf('notes', 'oooooooooooobo'),
  ]
}

describe('silence below the minimum', () => {
  it('declines to speak, and says why, on a nearly empty account', async () => {
    const brief = await buildBrief({
      timelines: [timelineOf('learn', 'iiiiiiiiiiiioo')],
      today: TODAY,
      synthesise: ok('should never be called'),
    })
    expect(brief.status).toBe('not-enough-data')
    expect(brief.synthesis).toBeNull()
    expect(brief.reason).toContain('at least')
  })

  it('shows nothing rather than a hedged half-brief', async () => {
    const brief = await buildBrief({ timelines: [timelineOf('learn', 'iiiiiiiiiiiioo')], today: TODAY })
    expect(brief.observations).toEqual([])
    expect(brief.proposals).toEqual([])
  })

  it('never spends a token when it has decided to stay quiet', async () => {
    const synthesise = ok('nope')
    await buildBrief({ timelines: [timelineOf('learn', 'iiiiiiiiiiiioo')], today: TODAY, synthesise })
    expect(synthesise).not.toHaveBeenCalled()
  })

  it('gives a Learn-only account a brief once it has enough history', async () => {
    // Learn is the only app now, so the gate needs just one app with history.
    const brief = await buildBrief({
      timelines: [timelineOf('learn', 'iiiiiiiooooooo')],
      today: TODAY,
    })
    expect(MIN_ACTIVE_APPS).toBe(1)
    expect(brief.status).toBe('observations-only')
    expect(brief.observations.map((o) => o.id)).toEqual(['learn-missed-days'])
  })

  it('counts apps with real history towards the gate', () => {
    const none = assessReadiness([timelineOf('learn', 'iiiiiiiiiiiiii')])
    expect(none.ready).toBe(false)
    expect(none.activeApps).toBeLessThan(MIN_ACTIVE_APPS)

    const oneApp = assessReadiness([timelineOf('learn', 'iooooooooooooo')])
    expect(oneApp.ready).toBe(true)

    const twoApps = assessReadiness([
      timelineOf('learn', 'iooooooooooooo'),
      timelineOf('notes', 'ooooooooooooob'),
    ])
    expect(twoApps.ready).toBe(true)
    expect(twoApps.activeDays).toBeGreaterThanOrEqual(MIN_ACTIVE_DAYS)
  })

  it('does not count an app whose fortnight is one day repeated fourteen times', () => {
    const untouched = assessReadiness([
      timelineOf('learn', 'iiiiiiiiiiiooo'),
      timelineOf('notes', 'oooooooooooooo'),
    ])
    expect(untouched.ready).toBe(false)
    expect(untouched.activeApps).toBe(1)
  })
})

describe('the rules always run, and always survive the model', () => {
  it('produces the deterministic brief with no synthesiser at all', async () => {
    const brief = await buildBrief({ timelines: richTimelines(), today: TODAY })
    expect(brief.status).toBe('observations-only')
    expect(brief.observations.map((o) => o.id)).toEqual(['learn-missed-days'])
    expect(brief.synthesis).toBeNull()
    expect(brief.model).toBeNull()
    expect(brief.reason).toBeNull()
  })

  it.each([
    ['budget-exhausted', 'spent'],
    ['rate-limited', 'slow down'],
  ] as const)('keeps the observations when the model would fail with %s', async (failure, detail) => {
    // With one app contributing observations the model is never reached, so
    // a failing model cannot cost the reader the rules' output.
    const synthesise = vi.fn(async (): Promise<SynthesisOutcome> => ({ ok: false, failure, detail }))
    const brief = await buildBrief({ timelines: richTimelines(), today: TODAY, synthesise })
    expect(synthesise).not.toHaveBeenCalled()
    expect(brief.status).toBe('observations-only')
    expect(brief.observations.map((o) => o.id)).toEqual(['learn-missed-days'])
    expect(brief.synthesis).toBeNull()
    expect(brief.synthesisFailure).toBe('not-requested')
  })
})

describe('when a token is worth spending', () => {
  it('does not buy a sentence when all observations come from one app', async () => {
    // brief.ts buys a model call only when observations touch at least
    // MIN_APPS_FOR_SYNTHESIS distinct apps. Learn is the only app with a rule,
    // so today that condition can never be met.
    const synthesise = ok('unnecessary')
    const brief = await buildBrief({ timelines: richTimelines(), today: TODAY, synthesise })
    expect(MIN_APPS_FOR_SYNTHESIS).toBe(2)
    expect(synthesise).not.toHaveBeenCalled()
    expect(brief.status).toBe('observations-only')
    expect(brief.observations.length).toBe(1)
    expect(brief.synthesisFailure).toBe('not-requested')
    expect(brief.reason).toContain('Only one app')
  })

  it('says so plainly when nothing crossed a threshold', async () => {
    const synthesise = ok('unnecessary')
    const brief = await buildBrief({
      timelines: [timelineOf('learn', 'iiooooooooooob'), timelineOf('notes', 'booooooooooooo')],
      today: TODAY,
      synthesise,
    })
    expect(synthesise).not.toHaveBeenCalled()
    expect(brief.status).toBe('ready')
    expect(brief.observations).toEqual([])
    expect(brief.reason).toContain('good version')
  })
})

describe('the model may join the facts and nothing more', () => {
  // buildBrief cannot reach the model with Learn alone (see above), so the
  // verification step is exercised directly, against the exact prompt the
  // brief would build from the learn-missed-days observation.
  const timelines = richTimelines()
  const observations = observe(timelines)
  const { allowedFigures } = buildPrompt({ today: TODAY, observations, timelines })

  it('keeps a synthesis whose every number came from the rules', () => {
    const result = verifySynthesis(
      'You ticked something off the study plan on 7 of the last 14 days. Half the fortnight was empty.',
      allowedFigures,
    )
    expect(result.ok).toBe(true)
  })

  it('drops a synthesis that states a figure the rules never produced', () => {
    const result = verifySynthesis('You have studied for 37 hours this fortnight.', allowedFigures)
    expect(result).toMatchObject({ ok: false, problem: 'invented-figure' })
    if (!result.ok) expect(result.detail).toContain('37')
  })

  it('drops a synthesis that turns a count into a cause', () => {
    const result = verifySynthesis(
      'Missing study days causes the plan to slip further.',
      allowedFigures,
    )
    expect(result).toMatchObject({ ok: false, problem: 'forbidden-claim' })
  })

  it('drops a synthesis that suggests moving the study plan', () => {
    // The plan being fixed is the product; a model offering to reschedule it
    // is rejected even though it breaks no other rule.
    const result = verifySynthesis(
      'Consider pushing back the study days you missed to next week.',
      allowedFigures,
    )
    expect(result).toMatchObject({ ok: false, problem: 'forbidden-claim' })
  })
})

describe('proposals are advice, never an action', () => {
  it('raises one for an act-severity missed-days fact', async () => {
    const brief = await buildBrief({ timelines: richTimelines(), today: TODAY })
    expect(brief.observations[0].severity).toBe('act')
    expect(brief.proposals).toHaveLength(1)
    const [proposal] = brief.proposals
    expect(proposal.id).toBe(`${TODAY}:learn-missed-days`)
    expect(proposal.state).toBe('pending')
    expect(proposal.apps).toEqual(['learn'])
  })

  it('raises none for a watch-severity fact', async () => {
    const brief = await buildBrief({
      timelines: [timelineOf('learn', 'iiiooooooooooo'), timelineOf('notes', 'oooooooooooobo')],
      today: TODAY,
    })
    expect(brief.observations[0].severity).toBe('watch')
    expect(brief.proposals).toEqual([])
  })

  it('never proposes changing the study plan', async () => {
    const brief = await buildBrief({ timelines: richTimelines(), today: TODAY })
    for (const proposal of brief.proposals) {
      expect(`${proposal.title} ${proposal.body}`).not.toMatch(
        /reschedul|push back|skip the (?:plan|study)|move the plan/i,
      )
    }
  })

  it('keeps ids stable across regenerations so a dismissal can stick', async () => {
    const first = await buildBrief({ timelines: richTimelines(), today: TODAY })
    const second = await buildBrief({ timelines: richTimelines(), today: TODAY })
    expect(second.proposals.map((p) => p.id)).toEqual(first.proposals.map((p) => p.id))
  })
})
