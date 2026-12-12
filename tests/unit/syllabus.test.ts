import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { articleMarkdown, renderArticle, resourcesFor } from '@/lib/syllabus/articles'
import {
  SYLLABUS,
  allTopics,
  chapterTopics,
  locateTopic,
  neighbours,
  partOf,
  topicHref,
  topicIdFromSlug,
  topicSlug,
} from '@/lib/syllabus/data'
import { buildSyllabusItems } from '@/lib/search'
import * as data from '@/lib/syllabus/data'

const DIR = path.join(process.cwd(), 'content', 'syllabus')

describe('syllabus outline', () => {
  it('has 22 chapters numbered 1 to 22, every one in exactly one part', () => {
    expect(SYLLABUS.chapters.map((c) => c.n)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1))
    for (const c of SYLLABUS.chapters) {
      expect(SYLLABUS.parts.filter((p) => p.chapters.includes(c.n)), `ch ${c.n}`).toHaveLength(1)
      expect(partOf(c.n)).toBeDefined()
    }
  })

  it('has 1,273 topics with unique ids that nest under their module and chapter', () => {
    const topics = allTopics()
    expect(topics).toHaveLength(1273)
    expect(new Set(topics.map((t) => t.topic.id)).size).toBe(1273)
    for (const { topic, module, chapter } of topics) {
      expect(topic.id.startsWith(`${module.id}.`), topic.id).toBe(true)
      expect(module.id.startsWith(`${chapter.n}.`), module.id).toBe(true)
    }
  })

  it('tags every topic core or advanced, 815 and 458 as the source states', () => {
    const levels = allTopics().map((t) => t.topic.level)
    expect(levels.filter((l) => l === 'core')).toHaveLength(815)
    expect(levels.filter((l) => l === 'adv')).toHaveLength(458)
  })

  it('round-trips a topic id through its URL slug', () => {
    for (const { topic } of allTopics()) {
      expect(topicIdFromSlug(topicSlug(topic.id))).toBe(topic.id)
      expect(topicSlug(topic.id)).not.toContain('.')
    }
    expect(topicHref('7.3.2')).toBe('/syllabus/7/7-3-2')
  })

  it('carries the overview stepper, priority key, level note, and methodology footer', () => {
    expect(SYLLABUS.overview.stepper).toHaveLength(5)
    expect(SYLLABUS.overview.stepper.map((s) => s.step)).toEqual(['1', '2', '3', '4A', '4B'])
    expect(SYLLABUS.overview.priorityKey).toHaveLength(4)
    expect(SYLLABUS.overview.levelNote).toContain('Core')
    expect(SYLLABUS.overview.footerNote).toContain('1 December 2026')
  })

  it('walks prev and next across chapter boundaries', () => {
    const lastOfOne = chapterTopics(SYLLABUS.chapters[0]).at(-1)!
    const firstOfTwo = chapterTopics(SYLLABUS.chapters[1])[0]
    expect(neighbours(lastOfOne.id).next?.topic.id).toBe(firstOfTwo.id)
    expect(neighbours(firstOfTwo.id).prev?.topic.id).toBe(lastOfOne.id)
    expect(neighbours(allTopics()[0].topic.id).prev).toBeUndefined()
    expect(locateTopic('99.1.1')).toBeUndefined()
  })
})

describe('syllabus articles and resources', () => {
  it('has an article for every topic, with the six sections every article uses', () => {
    for (const { topic } of allTopics()) {
      const md = articleMarkdown(topic.id)
      expect(md, topic.id).toBeTruthy()
      for (const h of ['TL;DR', 'Explanation', 'Key points', 'Example', 'Pitfalls', 'Interview questions']) {
        expect(md, `${topic.id} ${h}`).toContain(`## ${h}`)
      }
    }
  })

  it('renders an article to HTML with h2 sections wrapped for quick revision and no raw HTML passed through', () => {
    const blocks = renderArticle('1.1.1')!
    const html = blocks.map((b) => (b.kind === 'html' ? b.html : '')).join('')
    expect(html).toContain('<h2 id="tl-dr"')
    expect(html).toContain('<section class="syl-sec" data-h="tl;dr">')
    expect(html).toContain('<section class="syl-sec" data-h="interview questions">')
    // Find an article that mentions a raw tag in prose and check it is escaped.
    const withTag = allTopics().find(({ topic }) => /<(div|span|br)\b/.test(articleMarkdown(topic.id) ?? ''))
    if (withTag) {
      const rendered = renderArticle(withTag.topic.id)!.map((b) => (b.kind === 'html' ? b.html : '')).join('')
      expect(rendered).not.toMatch(/<div(?![^>]*class="course-scroll")[ >]/)
    }
  })

  it('keys every resource to a real module or topic', () => {
    const resources = JSON.parse(readFileSync(path.join(DIR, 'resources.json'), 'utf8')) as Record<string, unknown[]>
    const modules = new Set(SYLLABUS.chapters.flatMap((c) => c.modules.map((m) => m.id)))
    for (const key of Object.keys(resources)) {
      const known = key.split('.').length === 2 ? modules.has(key) : Boolean(locateTopic(key))
      expect(known, key).toBe(true)
    }
    expect(Object.values(resources).flat()).toHaveLength(2295)
    expect(resourcesFor('1.1.1').module.length).toBeGreaterThan(0)
  })
})

describe('privacy', () => {
  it('never writes the personal resume question bank into the public content', () => {
    // The repo is public. The bank lives in the owner-only database table.
    const files = ['syllabus.json', 'resources.json', ...readdirSync(path.join(DIR, 'articles')).map((f) => `articles/${f}`)]
    for (const f of files) {
      const text = readFileSync(path.join(DIR, f), 'utf8')
      // Phrases only the resume section uses. A boolean, so a failure names
      // the file instead of dumping a chapter of articles into the log.
      const leaked = /Resume question bank|Rehearse these 20 first|Flag on the resume|Fix these on the resume/i.test(text)
      expect(leaked, f).toBe(false)
    }
  })
})

describe('syllabus search rows', () => {
  it('adds one row per chapter and one per topic, each linking to its page', () => {
    const items = buildSyllabusItems(data)
    expect(items).toHaveLength(22 + 1273)
    expect(items.find((i) => i.id === 'syllabus-topic:7.3.2')?.href).toBe('/syllabus/7/7-3-2')
    expect(items.find((i) => i.id === 'syllabus-ch:7')?.href).toBe('/syllabus/7')
  })
})
