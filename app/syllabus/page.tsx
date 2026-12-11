import { ContinueSyllabus, type TopicStub } from '@/components/syllabus/SyllabusLinks'
import SyllabusTimeline, { type PartGroup } from '@/components/syllabus/SyllabusTimeline'
import {
  SYLLABUS,
  TRACK_LABEL,
  allTopics,
  chapterHref,
  chapterTopics,
  getChapter,
  topicItemId,
} from '@/lib/syllabus/data'

export const metadata = {
  title: 'Timeline | Syllabus | Unyfide',
  description: 'The AI Engineer and Forward Deployed Engineer syllabus: 22 chapters and 1,273 topics, in order.',
}

function groups(): PartGroup[] {
  return SYLLABUS.parts
    .filter((p) => p.chapters.length > 0)
    .map((p) => ({
      id: p.id,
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
          topicCount: topics.length,
          core: topics.filter((t) => t.level === 'core').length,
          advanced: topics.filter((t) => t.level === 'adv').length,
          moduleCount: c.modules.length,
          itemIds: topics.map((t) => topicItemId(t.id)),
        }
      }),
    }))
}

export default function SyllabusPage() {
  const { overview } = SYLLABUS
  const parts = groups()
  const allItemIds = parts.flatMap((p) => p.chapters.flatMap((c) => c.itemIds))

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="eyebrow">{overview.eyebrow}</p>
        <h1>{overview.title}</h1>
        <p className="course-measure text-sm text-[var(--text-muted)]">{overview.lede}</p>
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

      <ContinueSyllabus
        topics={allTopics().map(({ topic }): TopicStub => [topic.id, topic.title])}
        chapters={Object.fromEntries(SYLLABUS.chapters.map((c) => [String(c.n), c.title]))}
      />

      <SyllabusTimeline parts={parts} allItemIds={allItemIds} />
    </div>
  )
}
