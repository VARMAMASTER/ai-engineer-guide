import { SOURCE_REGION } from './sources'
import { clean, decodeEntities, tag, textTag, timestamp } from './xml'
import type { FeedItem, FeedSource } from './types'

/**
 * Keyless RSS/Atom news sources — primary AI labs, breaking AI tech news, and
 * Indian tech/policy coverage.
 *
 * Primary AI lab feeds (`openai`, `deepmind`, `huggingface`) and `techcrunch`
 * intentionally omit remote `image` URLs so Next's image optimizer never fails
 * on unallowlisted CDNs; `FeedBoard` renders them cleanly as crisp text cards.
 */

export const OPENAI_URL = 'https://openai.com/news/rss.xml'
export const DEEPMIND_URL = 'https://deepmind.google/blog/rss.xml'
export const HUGGINGFACE_URL = 'https://huggingface.co/blog/feed.xml'
export const TECHCRUNCH_AI_URL = 'https://techcrunch.com/category/artificial-intelligence/feed/'
export const ARS_URL = 'https://arstechnica.com/ai/feed/'
export const VERGE_URL = 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml'
export const MEDIANAMA_URL = 'https://www.medianama.com/tag/artificial-intelligence/feed/'
export const INDIAN_EXPRESS_URL =
  'https://indianexpress.com/section/technology/artificial-intelligence/feed/'

/** Hard cap on the merged news feed. */
export const MAX_NEWS_ITEMS = 60

/**
 * Per-publisher cap, applied newest-first before the overall cap.
 * Keeps loud publishers (like Indian Express or TechCrunch) from drowning out
 * OpenAI, DeepMind, Hugging Face, and MediaNama.
 */
export const MAX_PER_SOURCE = 10

const ITEM = /<item[\s>][\s\S]*?<\/item>/g
const ENTRY = /<entry[\s>][\s\S]*?<\/entry>/g

const MEDIA_CONTENT = /<media:content\b[^>]*?\burl="([^"]+)"/
const MEDIA_THUMBNAIL = /<media:thumbnail\b[^>]*?\burl="([^"]+)"/
const IMG_SRC = /<img\b[^>]*?\ssrc="([^"]+)"/
const ALTERNATE_LINK = /<link\b[^>]*\brel="alternate"[^>]*\bhref="([^"]+)"/
const ANY_LINK_HREF = /<link\b[^>]*\bhref="([^"]+)"/

/** An absolute https URL, or undefined — the UI renders a text card for undefined. */
function imageUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  const url = decodeEntities(clean(raw))
  return url.startsWith('https://') ? url : undefined
}

function firstMatch(block: string, re: RegExp): string | undefined {
  const m = block.match(re)
  return m ? m[1] : undefined
}

function parseRss(
  xml: string,
  source: FeedSource,
  findImage?: (block: string) => string | undefined,
  defaultMeta?: string,
): FeedItem[] {
  const items: FeedItem[] = []
  for (const block of xml.match(ITEM) ?? []) {
    const title = textTag(block, 'title')
    const url = textTag(block, 'link')
    const when = timestamp(tag(block, 'pubDate') || tag(block, 'dc:date'))
    if (!title || !url.startsWith('http') || !when) continue
    items.push({
      id: textTag(block, 'guid') || url,
      title,
      url,
      source,
      region: SOURCE_REGION[source],
      date: when.date,
      published: when.iso,
      image: findImage ? imageUrl(findImage(block)) : undefined,
      meta: textTag(block, 'dc:creator') || defaultMeta,
    })
  }
  return items
}

function parseAtom(
  xml: string,
  source: FeedSource,
  findImage?: (block: string) => string | undefined,
  defaultMeta?: string,
): FeedItem[] {
  const items: FeedItem[] = []
  for (const block of xml.match(ENTRY) ?? []) {
    const title = textTag(block, 'title')
    const href = firstMatch(block, ALTERNATE_LINK) ?? firstMatch(block, ANY_LINK_HREF)
    const url = href ? decodeEntities(clean(href)) : ''
    const when = timestamp(tag(block, 'published') || tag(block, 'updated'))
    if (!title || !url.startsWith('http') || !when) continue
    items.push({
      id: textTag(block, 'id') || url,
      title,
      url,
      source,
      region: SOURCE_REGION[source],
      date: when.date,
      published: when.iso,
      image: findImage ? imageUrl(findImage(block)) : undefined,
      meta: textTag(block, 'name') || defaultMeta,
    })
  }
  return items
}

/** Handles publishers that emit either RSS 2.0 `<item>` or Atom `<entry>`. */
function parseRssOrAtom(xml: string, source: FeedSource, defaultMeta?: string): FeedItem[] {
  const rss = parseRss(xml, source, undefined, defaultMeta)
  if (rss.length > 0) return rss
  return parseAtom(xml, source, undefined, defaultMeta)
}

/** The wide `<media:content>` hero, falling back to the square thumbnail. */
function mediaRssImage(block: string): string | undefined {
  return firstMatch(block, MEDIA_CONTENT) ?? firstMatch(block, MEDIA_THUMBNAIL)
}

/** OpenAI News official RSS feed. */
export function parseOpenAi(xml: string): FeedItem[] {
  return parseRssOrAtom(xml, 'openai', 'OpenAI News')
}

/** Google DeepMind blog RSS feed. */
export function parseDeepMind(xml: string): FeedItem[] {
  return parseRssOrAtom(xml, 'deepmind', 'DeepMind Blog')
}

/** Hugging Face blog RSS/Atom feed. */
export function parseHuggingFace(xml: string): FeedItem[] {
  return parseRssOrAtom(xml, 'huggingface', 'Hugging Face Blog')
}

/** TechCrunch AI category RSS feed. */
export function parseTechCrunch(xml: string): FeedItem[] {
  return parseRssOrAtom(xml, 'techcrunch', 'TechCrunch AI')
}

/** Ars Technica's AI feed: RSS 2.0 with Media RSS image tags. */
export function parseArs(xml: string): FeedItem[] {
  return parseRss(xml, 'ars', mediaRssImage)
}

/** The Indian Express AI section: RSS 2.0, Media RSS, ~200 items deep. */
export function parseIndianExpress(xml: string): FeedItem[] {
  return parseRss(xml, 'indianexpress', mediaRssImage)
}

/** MediaNama's AI tag feed: RSS 2.0, no Media RSS, frequently no image. */
export function parseMedianama(xml: string): FeedItem[] {
  return parseRss(xml, 'medianama', (block) =>
    firstMatch(`${tag(block, 'content:encoded')}\n${tag(block, 'description')}`, IMG_SRC),
  )
}

/** The Verge's AI feed: Atom, with the image only inside the content HTML. */
export function parseVerge(xml: string): FeedItem[] {
  const items: FeedItem[] = []
  for (const block of xml.match(ENTRY) ?? []) {
    const title = textTag(block, 'title')
    const href = firstMatch(block, ALTERNATE_LINK)
    const url = href ? decodeEntities(clean(href)) : ''
    const when = timestamp(tag(block, 'published') || tag(block, 'updated'))
    if (!title || !url.startsWith('http') || !when) continue
    const body = `${tag(block, 'content')}\n${tag(block, 'summary')}`
    items.push({
      id: textTag(block, 'id') || url,
      title,
      url,
      source: 'verge',
      region: SOURCE_REGION.verge,
      date: when.date,
      published: when.iso,
      image: imageUrl(firstMatch(body, IMG_SRC)),
      meta: textTag(block, 'name') || undefined,
    })
  }
  return items
}

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'for', 'from', 'has', 'have',
  'how', 'in', 'into', 'is', 'it', 'its', 'new', 'not', 'of', 'on', 'or', 'out', 'over', 's',
  'says', 'say', 'said', 't', 'that', 'the', 'their', 'this', 'to', 'up', 'was', 'what', 'why',
  'will', 'with', 'you', 'your',
])

const TITLE_MIN_SHARED = 4
const TITLE_SIMILARITY = 0.7

function titleTokens(title: string): Set<string> {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length > 0 && !STOPWORDS.has(w))
  return new Set(words)
}

function sameStory(a: Set<string>, b: Set<string>): boolean {
  let shared = 0
  for (const w of a) if (b.has(w)) shared++
  if (shared < TITLE_MIN_SHARED) return false
  const union = a.size + b.size - shared
  return union > 0 && shared / union >= TITLE_SIMILARITY
}

/**
 * Merge parsed source lists into the news feed:
 *   1. Dedupe by URL.
 *   2. Collapse near-identical headlines across publishers, keeping the earliest.
 *   3. Sort newest first.
 *   4. Cap per publisher (`MAX_PER_SOURCE`) and overall (`MAX_NEWS_ITEMS`).
 */
export function mergeNews(lists: FeedItem[][]): FeedItem[] {
  const byUrl = new Map<string, FeedItem>()
  for (const list of lists) {
    for (const item of list) {
      if (!byUrl.has(item.url)) byUrl.set(item.url, item)
    }
  }

  const when = (i: FeedItem) => i.published ?? i.date
  const kept: { item: FeedItem; tokens: Set<string> }[] = []
  for (const item of byUrl.values()) {
    const tokens = titleTokens(item.title)
    const clash = kept.find((k) => sameStory(k.tokens, tokens))
    if (!clash) {
      kept.push({ item, tokens })
      continue
    }
    if (when(item) < when(clash.item)) {
      clash.item = item
      clash.tokens = tokens
    }
  }

  const sorted = kept.map((k) => k.item).sort((a, b) => when(b).localeCompare(when(a)))

  const perSource = new Map<FeedItem['source'], number>()
  const merged: FeedItem[] = []
  for (const item of sorted) {
    if (merged.length >= MAX_NEWS_ITEMS) break
    const taken = perSource.get(item.source) ?? 0
    if (taken >= MAX_PER_SOURCE) continue
    perSource.set(item.source, taken + 1)
    merged.push(item)
  }
  return merged
}
