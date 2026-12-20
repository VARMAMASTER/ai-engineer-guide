import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { parseArxiv } from '@/lib/feed/arxiv'
import { parseHn, hnUrls, hnHotScore, mergeHnPayloads } from '@/lib/feed/hn'

const xml = readFileSync('tests/fixtures/arxiv.xml', 'utf8')
const hnJson = JSON.parse(readFileSync('tests/fixtures/hn.json', 'utf8'))

const now = [...xml.matchAll(/<published>(\d{4}-\d{2}-\d{2})/g)]
  .map((m) => m[1])
  .reduce((a, b) => (a > b ? a : b))

describe('parseArxiv', () => {
  it('extracts items with id, title, url, and date', () => {
    const items = parseArxiv(xml, now)
    expect(items.length).toBeGreaterThan(0)
    for (const i of items) {
      expect(i.id).toBeTruthy()
      expect(i.title.length).toBeGreaterThan(5)
      expect(i.url.startsWith('http')).toBe(true)
      expect(i.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(i.source).toBe('arxiv')
    }
  })

  it('collapses whitespace inside titles', () => {
    const items = parseArxiv(xml, now)
    for (const i of items) expect(i.title).not.toMatch(/\s{2,}|\n/)
  })

  it('filters to the last seven days relative to now', () => {
    const items = parseArxiv(xml, '1999-01-01')
    expect(items).toHaveLength(0)
  })

  it('excludes an item published after now', () => {
    const future = `<feed><entry>
      <id>http://arxiv.org/abs/9999.99999v1</id>
      <title>Time-travelling paper</title>
      <published>2030-01-01T00:00:00Z</published>
    </entry></feed>`
    expect(parseArxiv(future, '2020-01-01')).toHaveLength(0)
  })

  it('decodes HTML entities in titles', () => {
    const encoded = `<feed><entry>
      <id>http://arxiv.org/abs/1234.5678v1</id>
      <title>Foo &amp; Bar &lt;Test&gt; &quot;quoted&quot; &#39;it&#39;s&#39;</title>
      <published>${now}T00:00:00Z</published>
    </entry></feed>`
    const items = parseArxiv(encoded, now)
    expect(items).toHaveLength(1)
    expect(items[0].title).toBe(`Foo & Bar <Test> "quoted" 'it's'`)
  })

  it('returns an empty array for malformed xml', () => {
    expect(parseArxiv('<not-a-feed/>', '2099-01-01')).toEqual([])
    expect(parseArxiv('', '2099-01-01')).toEqual([])
  })
})

describe('hnUrls', () => {
  it('builds one URL per hot AI search term with popularity search, typoTolerance off, points floor, and recency filter', () => {
    const urls = hnUrls(new Date('2026-09-06T00:00:00Z'))
    expect(urls).toHaveLength(10)
    for (const url of urls) {
      expect(url).toContain('https://hn.algolia.com/api/v1/search?query=')
      expect(url).toContain('tags=story')
      expect(url).toContain('typoTolerance=false')
      expect(url).toMatch(/numericFilters=points>25,created_at_i>\d+/)
    }
    const terms = [
      'LLM',
      'OpenAI',
      'Anthropic',
      'Claude',
      'Gemini',
      'DeepSeek',
      'AI agents',
      'Hugging Face',
      'language model',
      'transformer',
    ]
    for (const term of terms) {
      expect(urls.some((u) => u.includes(`query=${encodeURIComponent(term)}`))).toBe(true)
    }
    expect(urls.some((u) => /query=RAG(&|$)/.test(u))).toBe(false)
  })

  it('produces an identical URL set for two calls within the same 30-minute cache bucket', () => {
    const first = hnUrls(new Date('2026-09-06T03:00:00Z'))
    const secondsLater = hnUrls(new Date('2026-09-06T03:00:07Z'))
    expect(secondsLater).toEqual(first)

    const otherEdgeOfBucket = hnUrls(new Date('2026-09-06T03:29:59Z'))
    expect(otherEdgeOfBucket).toEqual(first)
  })

  it('produces a different URL set once the call crosses into the next 30-minute bucket', () => {
    const first = hnUrls(new Date('2026-09-06T03:00:00Z'))
    const nextBucket = hnUrls(new Date('2026-09-06T03:30:00Z'))
    expect(nextBucket).not.toEqual(first)
  })
})

describe('mergeHnPayloads', () => {
  const hot = {
    objectID: '111',
    title: 'Major AI model release',
    created_at: '2026-09-06T08:00:00Z',
    points: 420,
    num_comments: 180,
    url: 'https://example.com/shared',
  }
  const olderLow = {
    objectID: '222',
    title: 'Older low-points post',
    created_at: '2026-09-04T00:00:00Z',
    points: 40,
  }
  const newerLow = {
    objectID: '333',
    title: 'Newer low-points post',
    created_at: '2026-09-06T09:00:00Z',
    points: 30,
  }
  const payloadA = { hits: [{ ...hot, points: 300 }, olderLow] }
  const payloadB = { hits: [hot, newerLow] }

  it('dedupes a story matching multiple terms and keeps the higher points snapshot', () => {
    const items = mergeHnPayloads([payloadA, payloadB], new Date('2026-09-06T10:00:00Z'))
    const ids = items.map((i) => i.id)
    expect(ids.filter((id) => id === 'hn-111')).toHaveLength(1)
    expect(new Set(ids).size).toBe(ids.length)
    expect(items.find((i) => i.id === 'hn-111')?.points).toBe(420)
    expect(ids).toContain('hn-222')
    expect(ids).toContain('hn-333')
  })

  it('ranks merged results by time-decayed hotness score instead of raw timestamp', () => {
    const ref = new Date('2026-09-06T10:00:00Z')
    const items = mergeHnPayloads([payloadA, payloadB], ref)
    expect(items.map((i) => i.id)).toEqual(['hn-111', 'hn-333', 'hn-222'])
    expect(hnHotScore(420, hot.created_at, ref.getTime())).toBeGreaterThan(
      hnHotScore(30, newerLow.created_at, ref.getTime()),
    )
  })

  it('returns an empty array when every payload is malformed', () => {
    expect(mergeHnPayloads([null, {}, { hits: 'nope' }])).toEqual([])
  })
})

describe('parseHn', () => {
  it('maps hits to feed items with full published instant and points', () => {
    const items = parseHn(hnJson)
    expect(items.length).toBeGreaterThan(0)
    for (const i of items) {
      expect(i.source).toBe('hn')
      expect(i.url.startsWith('http')).toBe(true)
      expect(i.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(i.published).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    }
  })

  it('includes points and comments count in meta when present', () => {
    const items = parseHn({
      hits: [
        {
          objectID: '99',
          title: 'Hot AI launch',
          created_at: '2026-09-06T10:00:00Z',
          points: 512,
          num_comments: 204,
          url: 'https://example.com/hot',
        },
      ],
    })
    expect(items[0].points).toBe(512)
    expect(items[0].meta).toBe('512 points · 204 comments')
    expect(items[0].published).toBe('2026-09-06T10:00:00.000Z')
  })

  it('falls back to the HN permalink when a story has no url', () => {
    const items = parseHn({ hits: [{ objectID: '42', title: 'Ask HN: something', created_at: '2026-09-01T00:00:00Z', points: 30, url: null }] })
    expect(items[0].url).toBe('https://news.ycombinator.com/item?id=42')
  })

  it('returns an empty array for a malformed payload', () => {
    expect(parseHn(null)).toEqual([])
    expect(parseHn({})).toEqual([])
    expect(parseHn({ hits: 'nope' })).toEqual([])
  })

  it('skips hits with no title', () => {
    expect(parseHn({ hits: [{ objectID: '1', created_at: '2026-09-01T00:00:00Z' }] })).toEqual([])
  })
})
