import Link from 'next/link'
import { ContinueSyllabus, type TopicStub } from '@/components/syllabus/SyllabusLinks'
import SyllabusTimeline, {
  type FinishMilestone,
  type PartGroup,
} from '@/components/syllabus/SyllabusTimeline'
import {
  SYLLABUS,
  TRACK_LABEL,
  allTopics,
  chapterHref,
  chapterTopics,
  getChapter,
  moduleNotesHref,
  topicHref,
  topicItemId,
} from '@/lib/syllabus/data'

export const metadata = {
  title: 'Timeline | Syllabus | Unyfide',
  description: 'The AI Engineer and Forward Deployed Engineer syllabus: 22 chapters and 1,273 topics, in order.',
}

const PART_STEP: Record<string, string> = {
  foundations: '1',
  'llm-core': '2',
  production: '3',
  'ai-engineer': '4A',
  fde: '4B',
}

function groups(): PartGroup[] {
  return SYLLABUS.parts
    .filter((p) => p.chapters.length > 0)
    .map((p) => ({
      id: p.id,
      step: PART_STEP[p.id] ?? p.label,
      label: p.label,
      title: p.title,
      blurb: p.blurb,
      meta: p.meta,
      track: p.track,
      chapters: p.chapters.map((n) => {
        const c = getChapter(n)!
        const topics = chapterTopics(c)
        return {
          n,
          href: chapterHref(n),
          title: c.title,
          track: c.track,
          trackLabel: TRACK_LABEL[c.track],
          priority: c.priority,
          episodes: c.episodes,
          evidence: c.evidence,
          project: c.project,
          topicCount: topics.length,
          core: topics.filter((t) => t.level === 'core').length,
          advanced: topics.filter((t) => t.level === 'adv').length,
          moduleCount: c.modules.length,
          itemIds: topics.map((t) => topicItemId(t.id)),
          modules: c.modules.map((m) => ({
            id: m.id,
            title: m.title,
            notesHref: moduleNotesHref(m.id),
            coreCount: m.topics.filter((t) => t.level === 'core').length,
            advCount: m.topics.filter((t) => t.level === 'adv').length,
            itemIds: m.topics.map((t) => topicItemId(t.id)),
            topics: m.topics.map((t) => ({
              id: t.id,
              title: t.title,
              level: t.level,
              href: topicHref(t.id),
              itemId: topicItemId(t.id),
            })),
          })),
        }
      }),
    }))
}

function finishMilestone(): FinishMilestone | undefined {
  const finish = SYLLABUS.parts.find((p) => p.chapters.length === 0)
  if (!finish) return undefined
  return {
    id: finish.id,
    step: '★',
    label: finish.label,
    title: finish.title,
    blurb: finish.blurb,
  }
}

export default function SyllabusPage() {
  const { overview } = SYLLABUS
  const parts = groups()
  const finishPart = finishMilestone()
  const allItemIds = parts.flatMap((p) => p.chapters.flatMap((c) => c.itemIds))

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow">{overview.eyebrow}</p>
        <h1>{overview.title}</h1>
        <p className="course-measure text-sm text-[var(--text-muted)]">{overview.lede}</p>
        <Link
          href="/question-bank"
          prefetch={false}
          className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Jump to the resume question bank →
        </Link>
      </div>

      <dl className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-3">
        {overview.stats.map((s) => (
          <div key={s.label} className="panel flex min-w-0 flex-col gap-0.5 p-3">
            <dt className="order-2 text-xs leading-snug text-[var(--text-muted)]">{s.label}</dt>
            <dd className="order-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
              {s.figure}
            </dd>
          </div>
        ))}
      </dl>

      {overview.stepper.length > 0 ? (
        <section
          aria-labelledby="syllabus-glance"
          className="panel flex min-w-0 flex-col gap-3 p-4 md:p-5"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id="syllabus-glance" className="text-base font-semibold md:text-lg">
              The path at a glance
            </h2>
            {overview.stepperIntro ? (
              <p className="text-sm text-[var(--text-muted)]">{overview.stepperIntro}</p>
            ) : null}
          </div>
          <ol className="syl-stepper">
            {overview.stepper.map((s) => (
              <li key={s.id} className="min-w-0">
                <a
                  href={s.href}
                  className="group flex min-h-11 min-w-0 items-center gap-3 rounded-[var(--radius-sm)] transition-colors hover:text-[var(--accent)] md:flex-col md:items-center md:text-center"
                >
                  <span
                    className="syl-step-dot"
                    data-step-track={s.track === 'core' ? undefined : s.track}
                    aria-hidden="true"
                  >
                    {s.step}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium">{s.title}</span>
                    <span className="readout text-[var(--text-muted)]">{s.subtitle}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <ContinueSyllabus
        topics={allTopics().map(({ topic }): TopicStub => [topic.id, topic.title])}
        chapters={Object.fromEntries(SYLLABUS.chapters.map((c) => [String(c.n), c.title]))}
      />

      <SyllabusTimeline
        parts={parts}
        allItemIds={allItemIds}
        finishPart={finishPart}
        timelineIntro={overview.timelineIntro}
        priorityKey={overview.priorityKey}
        levelNote={overview.levelNote}
      />

      {overview.footerNote ? (
        <footer className="border-t border-[var(--panel-border)] pt-4">
          <p className="course-measure text-xs leading-relaxed text-[var(--text-muted)]">
            {overview.footerNote}
          </p>
        </footer>
      ) : null}
    </div>
  )
}
