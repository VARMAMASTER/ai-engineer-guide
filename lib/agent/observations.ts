/**
 * The rules. Arithmetic over `AppSummary` timelines, and not one token spent.
 *
 * Spec 5.4: "Deterministic rules compute the facts... Never spend a token where
 * a formula works." Everything in this file is a pure function you can test
 * exhaustively, and every figure the brief is ever allowed to state originates
 * here or in an app's own published summary. The model's job starts after this
 * file has finished and is limited to joining these sentences into one.
 *
 * Three constraints bind every rule below:
 *
 *  - **Never speak about an app that has no history.** A brand-new account has
 *    fourteen quiet days in Diet because it is new, not because it is slipping.
 *    Each rule requires the app to have been used at all before commenting.
 *  - **Observe, never diagnose.** Co-occurrence is reported as a count of days,
 *    phrased so that no causal reading is offered. "On five of those six days
 *    you also ticked nothing off the plan" is a fact; "skipping study makes you
 *    overeat" is noise dressed as medicine.
 *  - **Every figure appears in `figures`.** That is what lets `verify.ts` catch
 *    a model that invents a number.
 */
import type { AppTimeline, Observation } from './types'
import { activeDays, countDays, hasVariation, isActive, isQuiet, timelineFor } from './timeline'

/* ------------------------------------------------------------ thresholds -- */

/**
 * The thresholds, in one place and named, because every one of them is a
 * judgement about when a pattern stops being weather.
 */
export const THRESHOLDS = {
  /** An app must have been used on at least this many days before it is judged. */
  minActiveDaysToJudge: 3,
  /** Quiet days in the window before "you have stopped logging" is worth saying. */
  quietDaysWorthSaying: 3,
  /** Consecutive flat days before a stall is a stall rather than a fortnight. */
  flatRunWorthSaying: 10,
  /** Consecutive off-track days in one app before it is a run rather than a day. */
  offTrackRunWorthSaying: 3,
  /** Days two apps must be quiet together before the overlap is worth counting. */
  overlapWorthSaying: 3,
  /** Apps simultaneously off track on the most recent day before that is a fact. */
  simultaneousAppsWorthSaying: 2,
} as const

/* --------------------------------------------------------------- helpers -- */

/**
 * A timeline worth drawing conclusions about at all.
 *
 * Two conditions, not one. `activeDays` catches the app that has never been
 * used; `hasVariation` catches the app that CANNOT SAY it has never been used —
 * Ops publishes `ok` and "Nothing due today." whether you have no tasks or are
 * simply on top of them. See the note on `hasVariation`.
 */
function judgeable(timeline: AppTimeline | undefined): timeline is AppTimeline {
  return (
    timeline !== undefined &&
    activeDays(timeline) >= THRESHOLDS.minActiveDaysToJudge &&
    hasVariation(timeline)
  )
}

/* ----------------------------------------------------------------- rules -- */

/**
 * Learn: scheduled days on which nothing was ticked off.
 *
 * This observes; it never proposes a change to the plan. The plan being fixed
 * is the product, and an agent that offered to reschedule the week would be the
 * exact thing spec 5.4 refuses to build.
 */
function learnMissedDays(timelines: AppTimeline[]): Observation | null {
  const learn = timelineFor(timelines, 'learn')
  if (!judgeable(learn)) return null
  const missed = countDays(learn, isQuiet)
  if (missed < THRESHOLDS.quietDaysWorthSaying) return null
  const window = learn.days.length
  const done = window - missed
  return {
    id: 'learn-missed-days',
    apps: ['learn'],
    severity: missed >= window / 2 ? 'act' : 'watch',
    text: `You ticked something off the study plan on ${done} of the last ${window} days.`,
    figures: [String(done), String(window)],
  }
}

/* ------------------------------------------------------------- the suite -- */

/**
 * Every rule, run in order. Order is presentation order: the cross-app facts
 * last, because they are the ones the synthesis is meant to pick up.
 */
export function observe(timelines: AppTimeline[]): Observation[] {
  const out: Observation[] = []
  for (const rule of [learnMissedDays]) {
    const observation = rule(timelines)
    if (observation) out.push(observation)
  }
  return out
}

/** Only the days an app actually recorded something, per app. */
export function coverageOf(timelines: AppTimeline[]) {
  return timelines.map((t) => ({
    appId: t.appId,
    title: t.title,
    days: t.days.length,
    activeDays: countDays(t, isActive),
  }))
}
