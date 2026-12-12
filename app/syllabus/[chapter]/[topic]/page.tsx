import Link from 'next/link'
import { notFound } from 'next/navigation'
import Checkbox from '@/components/Checkbox'
import QuickRevisionProse from '@/components/syllabus/QuickRevisionProse'
import DoneAndNext from '@/components/syllabus/DoneAndNext'
import Card from '@/components/ui/Card'
import Panel from '@/components/ui/Panel'
import Tag from '@/components/ui/Tag'
import { renderArticle, resourcesFor, type Resource } from '@/lib/syllabus/articles'
import {
  LEVEL_LABEL,
  allTopics,
  chapterHref,
  locateTopic,
  neighbours,
  topicHref,
  topicIdFromSlug,
  topicItemId,
  topicSlug,
  type TopicLocation,
} from '@/lib/syllabus/data'

export const dynamicParams = false

export function generateStaticParams() {
  return allTopics().map(({ topic, chapter }) => ({
    chapter: String(chapter.n),
    topic: topicSlug(topic.id),
  }))
}

function find(chapter: string, topic: string): TopicLocation | undefined {
  const here = locateTopic(topicIdFromSlug(topic))
  return here && String(here.chapter.n) === chapter ? here : undefined
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string; topic: string }> }) {
  const { chapter, topic } = await params
  const here = find(chapter, topic)
  if (!here) return { title: 'Syllabus | Unyfide' }
  return {
    title: `${here.topic.title} | Ch ${here.chapter.n} | Syllabus | Unyfide`,
    description: `${here.topic.id} · ${here.module.title} · ${here.chapter.title}`,
  }
}

function ResourceList({ items }: { items: Resource[] }) {
  return (
    <ul className="flex min-w-0 flex-col gap-1">
      {items.map(([kind, title, url, note]) => (
        <li key={url + title} className="min-w-0">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 min-w-0 flex-col gap-0.5 rounded-[var(--radius-sm)] px-2 py-2 transition-colors hover:bg-[var(--accent-soft)]"
          >
            <span className="flex min-w-0 items-baseline gap-2">
              <Tag variant="outline" className="self-center">
                {kind}
              </Tag>
              <span className="min-w-0 text-sm font-medium text-[var(--accent)]">{title}</span>
            </span>
            {note ? <span className="text-xs leading-snug text-[var(--text-muted)]">{note}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  )
}

function Neighbour({ at, direction }: { at: TopicLocation; direction: 'Previous' | 'Next' }) {
  return (
    <Card href={topicHref(at.topic.id)} className="flex min-h-11 min-w-0 flex-col gap-1 p-4">
      <span className="eyebrow">
        {direction} · {at.topic.id}
      </span>
      <span className="text-sm font-medium">{at.topic.title}</span>
    </Card>
  )
}

export default async function TopicPage({ params }: { params: Promise<{ chapter: string; topic: string }> }) {
  const { chapter, topic } = await params
  const here = find(chapter, topic)
  if (!here) notFound()

  const blocks = renderArticle(here.topic.id)
  if (!blocks) notFound()

  const { own, module } = resourcesFor(here.topic.id)
  const { prev, next } = neighbours(here.topic.id)
  const itemId = topicItemId(here.topic.id)

  return (
    <article className="flex min-w-0 flex-col gap-6">
      <Panel className="flex min-w-0 flex-col gap-3 p-4 md:p-6">
        <p className="eyebrow">
          <Link href={chapterHref(here.chapter.n)} className="hover:text-[var(--accent)]">
            Ch {here.chapter.n} · {here.chapter.title}
          </Link>
        </p>
        <h1 className="course-title">{here.topic.title}</h1>
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <Tag className="readout">{here.topic.id}</Tag>
          <Tag variant={here.topic.level === 'adv' ? 'outline' : 'accent'}>{LEVEL_LABEL[here.topic.level]}</Tag>
          <Tag variant="outline">
            {here.module.id} {here.module.title}
          </Tag>
        </div>
      </Panel>

      <QuickRevisionProse blocks={blocks} className="course-measure" />

      {own.length + module.length > 0 ? (
        <section aria-labelledby="resources" className="flex min-w-0 flex-col gap-3 border-t border-[var(--panel-border)] pt-6">
          <h2 id="resources">Resources</h2>
          {own.length > 0 ? <ResourceList items={own} /> : null}
          {module.length > 0 ? (
            <>
              {own.length > 0 ? <h3 className="eyebrow mt-2">For the whole module</h3> : null}
              <ResourceList items={module} />
            </>
          ) : null}
        </section>
      ) : null}

      <div className="course-measure flex min-w-0 flex-col gap-3 border-t border-[var(--panel-border)] pt-1">
        <Checkbox itemId={itemId} label="Mark this topic as done" labelText={`Mark ${here.topic.id} ${here.topic.title} as done`} />
        {next ? (
          <DoneAndNext itemId={itemId} nextHref={topicHref(next.topic.id)} nextLabel={`${next.topic.id} ${next.topic.title}`} />
        ) : null}
      </div>

      <nav aria-label="Topics" className="grid min-w-0 gap-3 md:grid-cols-2">
        {prev ? <Neighbour at={prev} direction="Previous" /> : null}
        {next ? <Neighbour at={next} direction="Next" /> : null}
      </nav>
    </article>
  )
}
