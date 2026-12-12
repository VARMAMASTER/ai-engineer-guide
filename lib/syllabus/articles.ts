/* ============================================================================
   Syllabus articles and resources — SERVER ONLY, read at build time.
   ----------------------------------------------------------------------------
   1,273 Markdown articles (~4.5MB) and 2,295 links never reach a browser as
   data. Every topic page is prerendered, so what ships is finished HTML, the
   same way `lib/courses/render.ts` handles the course.

   Articles are split one file per chapter so building a topic page parses the
   ~200KB of its own chapter rather than the whole syllabus; each chapter file is
   parsed once per build worker and memoised.
   ========================================================================== */

import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Marked } from 'marked'
import { pageRenderer, renderBlocks, type CourseBlock } from '@/lib/courses/render'
import resources from '@/content/syllabus/resources.json'
import { SYLLABUS_HREF } from './data'

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'syllabus', 'articles')

const chapters = new Map<number, Record<string, string>>()

function chapterArticles(n: number): Record<string, string> {
  let found = chapters.get(n)
  if (!found) {
    const file = path.join(ARTICLES_DIR, `${String(n).padStart(2, '0')}.json`)
    found = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>
    chapters.set(n, found)
  }
  return found
}

/** The Markdown for one topic, or undefined if the import has no article for it. */
export function articleMarkdown(id: string): string | undefined {
  return chapterArticles(Number(id.split('.')[0]))[id]
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c])

/**
 * A renderer for one article page.
 *
 * The course renderer, with two differences. Headings start at `h2` because
 * on a topic page the article sits directly under the page's `h1`. And raw HTML
 * in the Markdown is shown as text rather than passed through: nine articles
 * mention tags like `<div>` in prose, and generated content has no business
 * injecting markup into the page.
 */
function articleRenderer(minHeadingDepth = 2): Marked {
  const marked = pageRenderer({ courseHref: SYLLABUS_HREF, partSlug: '', refs: new Map(), minHeadingDepth })
  marked.use({
    renderer: {
      html(token) {
        return escapeHtml(token.text)
      },
    },
  })
  return marked
}

function wrapSections(html: string, tag: 'h2' | 'h3'): string {
  const openRe = new RegExp(`(?=<${tag}\\b[^>]*>)`, 'i')
  const titleRe = new RegExp(`^<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const parts = html.split(openRe)
  return parts
    .map((chunk) => {
      const m = titleRe.exec(chunk)
      if (!m) return chunk
      const heading = m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
      return `<section class="syl-sec" data-h="${escapeHtml(heading)}">${chunk}</section>`
    })
    .join('')
}

function wrapBlocks(blocks: CourseBlock[], tag: 'h2' | 'h3'): CourseBlock[] {
  return blocks.map((b) => (b.kind === 'html' ? { kind: 'html', html: wrapSections(b.html, tag) } : b))
}

export function renderArticle(id: string): CourseBlock[] | null {
  const markdown = articleMarkdown(id)
  if (markdown === undefined) return null
  return wrapBlocks(renderBlocks(markdown, articleRenderer()), 'h2')
}

/**
 * Several articles on one page — a module read as notes. One renderer for the
 * whole page, so heading ids stay unique across articles (every article has a
 * "TL;DR"), and the prose starts at `h3` under each topic's own `h2`.
 */
export function renderNotes(ids: string[]): { id: string; blocks: CourseBlock[] }[] {
  const marked = articleRenderer(3)
  return ids.flatMap((id) => {
    const markdown = articleMarkdown(id)
    return markdown === undefined ? [] : [{ id, blocks: wrapBlocks(renderBlocks(markdown, marked), 'h3') }]
  })
}

/** `[kind, title, url, note]`, exactly as the import writes it. */
export type Resource = [kind: string, title: string, url: string, note: string]

const RES = resources as unknown as Record<string, Resource[]>

/** Links for the topic itself, and the ones that cover its whole module. */
export function resourcesFor(topicId: string): { own: Resource[]; module: Resource[] } {
  const moduleId = topicId.split('.').slice(0, 2).join('.')
  return { own: RES[topicId] ?? [], module: RES[moduleId] ?? [] }
}
