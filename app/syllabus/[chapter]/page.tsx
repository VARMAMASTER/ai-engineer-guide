import Link from 'next/link'
import { notFound } from 'next/navigation'
import ChapterTopics from '@/components/syllabus/ChapterTopics'
import { TopicMeter } from '@/components/syllabus/progress'
import Card from '@/components/ui/Card'
import Panel from '@/components/ui/Panel'
import Tag from '@/components/ui/Tag'
import {
  SYLLABUS,
  SYLLABUS_HREF,
  TRACK_LABEL,
  chapterHref,
  chapterTopics,
  getChapter,
  moduleNotesHref,
  partOf,
  topicHref,
  topicItemId,
} from '@/lib/syllabus/data'

export const dynamicParams = false

export function generateStaticParams() {
  return SYLLABUS.chapters.map((c) => ({ chapter: String(c.n) }))
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params
  const c = getChapter(Number(chapter))
  if (!c) return { title: 'Syllabus | Unyfide' }
  return {
    title: `Ch ${c.n}: ${c.title} | Syllabus | Unyfide`,
    description: `${chapterTopics(c).length} topics in ${c.modules.length} modules. ${c.project}`,
  }
}

export default async function ChapterPage({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params
  const c = getChapter(Number(chapter))
  if (!c) notFound()

  const part = partOf(c.n)
  const topics = chapterTopics(c)
  const itemIds = topics.map((t) => topicItemId(t.id))
  const prev = getChapter(c.n - 1)
  const next = getChapter(c.n + 1)

  const modules = c.modules.map((m) => ({
    id: m.id,
    title: m.title,
    notesHref: moduleNotesHref(m.id),
    topics: m.topics.map((t) => ({
      id: t.id,
      title: t.title,
      level: t.level,
      href: topicHref(t.id),
      itemId: topicItemId(t.id),
    })),
  }))

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Panel className="flex min-w-0 flex-col gap-3 p-4 md:p-6">
        <p className="eyebrow">
          <Link href={SYLLABUS_HREF} className="hover:text-[var(--accent)]">
            Syllabus
          </Link>
          {part ? ` · ${part.label}: ${part.title}` : ''} · Chapter {c.n}
        </p>
        <h1 className="course-title">{c.title}</h1>
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {c.priority ? <Tag variant="accent">{c.priority}</Tag> : null}
          <Tag variant="outline">{TRACK_LABEL[c.track]}</Tag>
          {c.episodes ? <Tag>{c.episodes}</Tag> : null}
        </div>
        {c.evidence ? <p className="text-sm text-[var(--text-muted)]">{c.evidence}</p> : null}
        <TopicMeter itemIds={itemIds} label={`Chapter ${c.n} topics done`} />
      </Panel>

      {c.project ? (
        <Panel tier="raised" className="flex min-w-0 flex-col gap-1 p-4">
          <h2 className="eyebrow">Chapter project</h2>
          <p className="text-sm">{c.project}</p>
        </Panel>
      ) : null}

      <ChapterTopics modules={modules} />

      <nav aria-label="Chapters" className="grid min-w-0 gap-3 md:grid-cols-2">
        {prev ? (
          <Card href={chapterHref(prev.n)} className="flex min-h-11 min-w-0 flex-col gap-1 p-4">
            <span className="eyebrow">Previous chapter</span>
            <span className="text-sm font-medium">
              {prev.n}. {prev.title}
            </span>
          </Card>
        ) : (
          <Card href={SYLLABUS_HREF} className="flex min-h-11 min-w-0 flex-col gap-1 p-4">
            <span className="eyebrow">Back to</span>
            <span className="text-sm font-medium">The syllabus timeline</span>
          </Card>
        )}
        {next ? (
          <Card href={chapterHref(next.n)} className="flex min-h-11 min-w-0 flex-col gap-1 p-4">
            <span className="eyebrow">Next chapter</span>
            <span className="text-sm font-medium">
              {next.n}. {next.title}
            </span>
          </Card>
        ) : null}
      </nav>
    </div>
  )
}
