import { NextResponse } from 'next/server'
import { renderArticle, resourcesFor } from '@/lib/syllabus/articles'
import { locateTopic, neighbours, topicIdFromSlug } from '@/lib/syllabus/data'

/**
 * Serves one rendered syllabus topic + its resources for the timeline reading
 * drawer without shipping 4.5MB of Markdown/articles inside `/syllabus`.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const id = topicIdFromSlug(slug)
  const here = locateTopic(id)
  if (!here) {
    return NextResponse.json({ error: 'Topic not found.' }, { status: 404 })
  }

  const blocks = renderArticle(id)
  if (!blocks) {
    return NextResponse.json({ error: 'Article not found.' }, { status: 404 })
  }

  const { prev, next } = neighbours(id)
  const resources = resourcesFor(id)

  return NextResponse.json(
    {
      id: here.topic.id,
      title: here.topic.title,
      level: here.topic.level,
      moduleId: here.module.id,
      moduleTitle: here.module.title,
      chapterN: here.chapter.n,
      chapterTitle: here.chapter.title,
      blocks,
      resources,
      prev: prev ? { id: prev.topic.id, title: prev.topic.title } : null,
      next: next ? { id: next.topic.id, title: next.topic.title } : null,
    },
    {
      headers: {
        'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    },
  )
}
