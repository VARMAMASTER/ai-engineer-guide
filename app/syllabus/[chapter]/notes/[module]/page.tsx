import Link from 'next/link'
import { notFound } from 'next/navigation'
import Checkbox from '@/components/Checkbox'
import CourseProse from '@/components/CourseProse'
import { QuickRevisionScope } from '@/components/syllabus/QuickRevisionProse'
import { TopicMeter } from '@/components/syllabus/progress'
import Card from '@/components/ui/Card'
import Panel from '@/components/ui/Panel'
import Tag from '@/components/ui/Tag'
import { renderNotes } from '@/lib/syllabus/articles'
import {
  LEVEL_LABEL,
  SYLLABUS,
  chapterHref,
  getModule,
  moduleNotesHref,
  topicHref,
  topicIdFromSlug,
  topicItemId,
  topicSlug,
} from '@/lib/syllabus/data'

export const dynamicParams = false

export function generateStaticParams() {
  return SYLLABUS.chapters.flatMap((c) =>
    c.modules.map((m) => ({ chapter: String(c.n), module: topicSlug(m.id) })),
  )
}

function find(chapter: string, slug: string) {
  const found = getModule(topicIdFromSlug(slug))
  return found && String(found.chapter.n) === chapter ? found : undefined
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string; module: string }> }) {
  const { chapter, module: slug } = await params
  const found = find(chapter, slug)
  if (!found) return { title: 'Syllabus | Unyfide' }
  return {
    title: `${found.module.id} ${found.module.title} notes | Syllabus | Unyfide`,
    description: `All ${found.module.topics.length} topics of ${found.module.title}, as one page.`,
  }
}

/**
 * A module read as notes: every topic's article in order on one page, the way
 * the source syllabus's "Read all as notes" works. Each topic keeps its own
 * anchor and done tick, so it is as trackable as the topic pages.
 */
export default async function ModuleNotesPage({ params }: { params: Promise<{ chapter: string; module: string }> }) {
  const { chapter, module: slug } = await params
  const found = find(chapter, slug)
  if (!found) notFound()
  const { module: mod, chapter: ch } = found

  const notes = renderNotes(mod.topics.map((t) => t.id))
  const itemIds = mod.topics.map((t) => topicItemId(t.id))
  const index = ch.modules.findIndex((m) => m.id === mod.id)
  const prev = ch.modules[index - 1]
  const next = ch.modules[index + 1]

  return (
    <article className="flex min-w-0 flex-col gap-6">
      <Panel className="flex min-w-0 flex-col gap-3 p-4 md:p-6">
        <p className="eyebrow">
          <Link href={chapterHref(ch.n)} className="hover:text-[var(--accent)]">
            Ch {ch.n} · {ch.title}
          </Link>
        </p>
        <h1 className="course-title">
          {mod.id} {mod.title}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          All {mod.topics.length} topics of this module as one page of notes.
        </p>
        <TopicMeter itemIds={itemIds} label={`Module ${mod.id} topics done`} />
      </Panel>

      <Panel className="flex min-w-0 flex-col gap-1 p-4 md:p-5">
        <h2 className="eyebrow">In this module</h2>
        <ol className="flex min-w-0 flex-col">
          {mod.topics.map((t) => (
            <li key={t.id} className="min-w-0">
              <a
                href={`#t-${topicSlug(t.id)}`}
                className="flex min-h-11 min-w-0 items-baseline gap-2.5 rounded-[var(--radius-sm)] px-1 py-2.5 text-sm transition-colors hover:bg-[var(--accent-soft)]"
              >
                <span className="readout shrink-0 text-[var(--accent)]">{t.id}</span>
                <span className="min-w-0">{t.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </Panel>

      <QuickRevisionScope>
        {notes.map(({ id, blocks }) => {
          const topic = mod.topics.find((t) => t.id === id)!
          return (
            <section
              key={id}
              id={`t-${topicSlug(id)}`}
              className="flex min-w-0 scroll-mt-24 flex-col gap-3 border-t border-[var(--panel-border)] pt-6"
            >
              <h2 className="course-measure flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="readout shrink-0 text-[var(--accent)]">{id}</span>
                <Link href={topicHref(id)} className="inline-flex min-h-11 min-w-0 items-center hover:text-[var(--accent)]">
                  {topic.title}
                </Link>
                {topic.level === 'adv' ? <Tag variant="outline">{LEVEL_LABEL.adv}</Tag> : null}
              </h2>
              <CourseProse blocks={blocks} className="course-measure" />
              <div className="course-measure mt-2 border-t border-[var(--panel-border)] pt-1">
                <Checkbox itemId={topicItemId(id)} label={`Mark ${id} as done`} labelText={`Mark ${id} ${topic.title} as done`} />
              </div>
            </section>
          )
        })}
      </QuickRevisionScope>

      <nav aria-label="Modules" className="grid min-w-0 gap-3 md:grid-cols-2">
        {prev ? (
          <Card href={moduleNotesHref(prev.id)} className="flex min-h-11 min-w-0 flex-col gap-1 p-4">
            <span className="eyebrow">Previous module</span>
            <span className="text-sm font-medium">
              {prev.id} {prev.title}
            </span>
          </Card>
        ) : null}
        {next ? (
          <Card href={moduleNotesHref(next.id)} className="flex min-h-11 min-w-0 flex-col gap-1 p-4">
            <span className="eyebrow">Next module</span>
            <span className="text-sm font-medium">
              {next.id} {next.title}
            </span>
          </Card>
        ) : null}
      </nav>
    </article>
  )
}
