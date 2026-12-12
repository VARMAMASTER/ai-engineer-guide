'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import type { Level, PriorityKeyItem, Track } from '@/lib/syllabus/data'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Panel from '../ui/Panel'
import Tag from '../ui/Tag'
import { cx } from '../ui/cx'
import TopicDrawer from './TopicDrawer'
import ChipFilter from './TrackFilter'
import { TopicCount, TopicMeter } from './progress'

export interface TimelineTopic {
  id: string
  title: string
  level: Level
  href: string
  itemId: string
}

export interface TimelineModule {
  id: string
  title: string
  notesHref: string
  coreCount: number
  advCount: number
  itemIds: string[]
  topics: TimelineTopic[]
}

export interface ChapterCard {
  n: number
  href: string
  title: string
  track: Track
  trackLabel: string
  priority: string
  episodes: string
  evidence: string
  project: string
  topicCount: number
  core: number
  advanced: number
  moduleCount: number
  itemIds: string[]
  modules: TimelineModule[]
}

export interface PartGroup {
  id: string
  step: string
  label: string
  title: string
  blurb: string
  meta: string
  track: Track
  chapters: ChapterCard[]
}

export interface FinishMilestone {
  id: string
  step: string
  label: string
  title: string
  blurb: string
}

type TrackFilterValue = 'all' | 'aie' | 'fde'
type LevelFilter = 'all' | Level

const TRACK_OPTIONS: { value: TrackFilterValue; label: string }[] = [
  { value: 'all', label: 'Both tracks' },
  { value: 'aie', label: 'AI Engineer' },
  { value: 'fde', label: 'FDE' },
]

const LEVEL_OPTIONS: { value: LevelFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'core', label: 'Core' },
  { value: 'adv', label: 'Advanced' },
]

const PRIORITY_CLASS: Record<PriorityKeyItem['kind'], string> = {
  must: 'tag-accent',
  plus: 'border-[var(--positive)] text-[var(--positive)]',
  diff: 'border-[var(--warning)] text-[var(--warning)]',
  found: 'tag-outline',
}

/** A shared chapter belongs to both tracks; a track chapter only to its own. */
function shown(track: Track, filter: TrackFilterValue): boolean {
  return filter === 'all' || track === 'core' || track === filter
}

function chapterPriorityClass(priority: string): string {
  const upper = priority.toUpperCase()
  if (upper.includes('MUST')) return PRIORITY_CLASS.must
  if (upper.includes('STRONG') || upper.includes('PLUS')) return PRIORITY_CLASS.plus
  if (upper.includes('DIFF')) return PRIORITY_CLASS.diff
  return PRIORITY_CLASS.found
}

/** Interactive topic tick button paired with a TopicDrawer trigger. */
function InlineTopicRow({
  topic,
  onOpen,
}: {
  topic: TimelineTopic
  onOpen: (id: string) => void
}) {
  const hydrated = useHydrated()
  const stored = useProgress((s) => Boolean(s.completed[topic.itemId]))
  const toggle = useProgress((s) => s.toggle)
  const done = hydrated && stored

  return (
    <li className="flex min-w-0 items-start gap-1" data-topic={topic.id} data-level={topic.level}>
      <label
        data-item-id={topic.itemId}
        data-completed={done ? 'true' : 'false'}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--accent-soft)]"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <input
            type="checkbox"
            checked={done}
            onChange={() => toggle(topic.itemId)}
            aria-label={`Mark ${topic.id} ${topic.title} as done`}
            className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-[6px] border border-[var(--panel-border)] bg-[var(--panel-solid)] transition-colors checked:border-[var(--accent)] checked:bg-[var(--accent)] hover:border-[var(--accent-line)]"
          />
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="var(--accent-contrast)"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none relative h-3 w-3 opacity-0 transition-opacity peer-checked:opacity-100"
          >
            <path d="M3 8.4l3.2 3.2L13 4.8" />
          </svg>
        </span>
      </label>
      <button
        type="button"
        onClick={() => onOpen(topic.id)}
        className="flex min-h-11 min-w-0 flex-1 items-baseline gap-2 rounded-[var(--radius-sm)] px-1.5 py-2.5 text-left text-xs transition-colors hover:bg-[var(--accent-soft)] md:text-sm"
      >
        <span className="readout shrink-0 text-[var(--text-faint)]">{topic.id}</span>
        <span className={done ? 'min-w-0 text-[var(--text-muted)] line-through' : 'min-w-0'}>
          {topic.title}
        </span>
        {topic.level === 'adv' ? (
          <Tag variant="outline" className="ml-auto shrink-0 self-center">
            Adv
          </Tag>
        ) : null}
      </button>
    </li>
  )
}

function filterChapterModules(
  chapter: ChapterCard,
  query: string,
  level: LevelFilter,
): TimelineModule[] | null {
  const levelMatch = (t: TimelineTopic) => level === 'all' || t.level === level

  if (!query) {
    return chapter.modules
      .map((m) => ({ ...m, topics: m.topics.filter(levelMatch) }))
      .filter((m) => m.topics.length > 0)
  }

  const chMatch = `${chapter.n} ${chapter.title} ${chapter.project} ${chapter.evidence}`
    .toLowerCase()
    .includes(query)

  const matchingMods: TimelineModule[] = []
  for (const m of chapter.modules) {
    const modMatch = `${m.id} ${m.title}`.toLowerCase().includes(query)
    const topics = m.topics.filter(
      (t) => levelMatch(t) && (chMatch || modMatch || `${t.id} ${t.title}`.toLowerCase().includes(query)),
    )
    if (topics.length > 0) matchingMods.push({ ...m, topics })
  }

  return matchingMods.length > 0 ? matchingMods : null
}

/**
 * Interactive vertical syllabus timeline with Track + Level + Search filtering,
 * priority legend, inline expandable modules + Build projects, and a
 * slide-over reading drawer (`TopicDrawer`) matching the source HTML flow.
 */
export default function SyllabusTimeline({
  parts,
  allItemIds,
  finishPart,
  timelineIntro,
  priorityKey,
  levelNote,
}: {
  parts: PartGroup[]
  allItemIds: string[]
  finishPart?: FinishMilestone
  timelineIntro?: string
  priorityKey?: PriorityKeyItem[]
  levelNote?: string
}) {
  const [track, setTrack] = useState<TrackFilterValue>('all')
  const [level, setLevel] = useState<LevelFilter>('all')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<Record<number, boolean>>({})
  const [drawerTopicId, setDrawerTopicId] = useState<string | null>(null)

  const q = query.trim().toLowerCase()

  const visible = useMemo(() => {
    const out: {
      part: PartGroup
      chapters: { chapter: ChapterCard; filteredModules: TimelineModule[] }[]
    }[] = []

    for (const part of parts) {
      const chapters: { chapter: ChapterCard; filteredModules: TimelineModule[] }[] = []
      for (const chapter of part.chapters) {
        if (!shown(chapter.track, track)) continue
        const filteredModules = filterChapterModules(chapter, q, level)
        if (!filteredModules) continue
        if (!q && filteredModules.length === 0 && level === 'adv' && chapter.advanced === 0) continue
        chapters.push({ chapter, filteredModules })
      }
      if (chapters.length > 0) out.push({ part, chapters })
    }
    return out
  }, [parts, track, q, level])

  const visibleChapters = visible.flatMap((v) => v.chapters.map((c) => c.chapter))
  const visibleIds = visibleChapters.flatMap((c) => c.itemIds)
  const allExpanded =
    visibleChapters.length > 0 && visibleChapters.every((c) => Boolean(expanded[c.n]))

  function toggleAll() {
    if (allExpanded) {
      setExpanded({})
      return
    }
    const next: Record<number, boolean> = {}
    for (const c of visibleChapters) next[c.n] = true
    setExpanded(next)
  }

  function toggleChapter(n: number) {
    setExpanded((prev) => ({ ...prev, [n]: !prev[n] }))
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {timelineIntro || priorityKey?.length || levelNote ? (
        <div className="flex min-w-0 flex-col gap-3">
          {timelineIntro ? (
            <p className="course-measure text-sm text-[var(--text-muted)]">{timelineIntro}</p>
          ) : null}
          {priorityKey && priorityKey.length > 0 ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {priorityKey.map((item) => (
                <Tag key={item.label} className={PRIORITY_CLASS[item.kind]}>
                  {item.label}
                </Tag>
              ))}
            </div>
          ) : null}
          {levelNote ? <p className="text-xs text-[var(--text-faint)]">{levelNote}</p> : null}
        </div>
      ) : null}

      <Panel className="flex min-w-0 flex-col gap-4 p-4 md:p-5">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <ChipFilter label="Track" options={TRACK_OPTIONS} value={track} onChange={setTrack} />
          <ChipFilter label="Level" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />
          <Button
            variant="quiet"
            onClick={toggleAll}
            data-testid="expand-all-chapters"
            aria-pressed={allExpanded}
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </Button>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter 22 chapters, 80 modules or 1,273 topics..."
            aria-label="Search syllabus topics"
            className="min-w-0 flex-1"
          />
          {q ? (
            <Button variant="quiet" onClick={() => setQuery('')}>
              Clear
            </Button>
          ) : null}
        </div>

        <TopicMeter
          itemIds={track === 'all' && !q ? allItemIds : visibleIds}
          label={
            track === 'all' && !q
              ? 'Syllabus topics done'
              : `Filtered syllabus topics done (${visibleChapters.length} chapters)`
          }
        />
      </Panel>

      {visible.length === 0 ? (
        <Panel className="p-6 text-sm text-[var(--text-muted)]">
          No chapters or topics match &ldquo;{query.trim()}&rdquo; under these filters.
        </Panel>
      ) : null}

      <ol className="syl-timeline flex min-w-0 flex-col gap-4" data-testid="syllabus-parts">
        {visible.flatMap(({ part, chapters }) => [
          <li
            key={part.id}
            id={part.id}
            className="mt-4 flex min-w-0 scroll-mt-24 flex-col gap-1 first:mt-0"
          >
            <span
              className="syl-mnode"
              data-step-track={part.track === 'core' ? undefined : part.track}
              aria-hidden="true"
            >
              {part.step}
            </span>
            <p className="eyebrow">{part.label}</p>
            <h2 className="text-lg font-semibold md:text-xl">{part.title}</h2>
            <p className="course-measure text-sm text-[var(--text-muted)]">{part.blurb}</p>
            <p className="readout text-[var(--text-faint)]">{part.meta}</p>
          </li>,
          ...chapters.map(({ chapter: c, filteredModules }) => {
            const isOpen = Boolean(q) || Boolean(expanded[c.n])
            return (
              <li key={c.n} className="min-w-0" data-chapter={c.n} data-track={c.track}>
                <span
                  className={cx(
                    'syl-cnode',
                    c.track === 'aie' && 'syl-cnode-aie',
                    c.track === 'fde' && 'syl-cnode-fde',
                  )}
                  aria-hidden="true"
                >
                  {String(c.n).padStart(2, '0')}
                </span>

                <Panel
                  className={cx(
                    'flex min-w-0 flex-col gap-3 p-4',
                    c.track === 'aie' && 'syl-ch-aie',
                    c.track === 'fde' && 'syl-ch-fde',
                  )}
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="readout text-[var(--accent)]">
                        CH {String(c.n).padStart(2, '0')}
                      </span>
                      {c.priority ? (
                        <Tag className={chapterPriorityClass(c.priority)}>{c.priority}</Tag>
                      ) : null}
                      <Tag variant="outline">{c.trackLabel}</Tag>
                      <Tag>
                        {c.core} core · {c.advanced} adv
                      </Tag>
                      {c.episodes ? <Tag variant="outline">{c.episodes}</Tag> : null}
                    </div>
                    <TopicCount itemIds={c.itemIds} label={`Chapter ${c.n} topics done`} />
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleChapter(c.n)}
                    aria-expanded={isOpen}
                    data-testid={`chapter-toggle-${c.n}`}
                    className="group flex min-h-11 min-w-0 w-full items-start justify-between gap-3 rounded-[var(--radius-sm)] text-left transition-colors hover:text-[var(--accent)]"
                  >
                    <span className="min-w-0 text-base font-medium leading-snug md:text-lg">
                      {c.title}
                    </span>
                    <span className="eyebrow shrink-0 self-center text-[var(--text-muted)] group-hover:text-[var(--accent)]">
                      {isOpen ? 'Hide modules ▲' : `${c.moduleCount} modules ▼`}
                    </span>
                  </button>

                  {c.evidence ? (
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">{c.evidence}</p>
                  ) : null}

                  {c.project ? (
                    <div className="surface-solid flex min-w-0 flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--panel-border)] px-3 py-2 text-xs">
                      <span className="eyebrow text-[var(--positive)]">Build project</span>
                      <span className="leading-relaxed text-[var(--text-muted)]">{c.project}</span>
                    </div>
                  ) : null}

                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <Link
                      href={c.href}
                      className="inline-flex min-h-11 items-center text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      Open Chapter {c.n} page →
                    </Link>
                    <span className="readout text-[var(--text-faint)]">
                      {c.moduleCount} modules · {c.topicCount} topics
                    </span>
                  </div>

                  {isOpen ? (
                    <div className="grid min-w-0 gap-3 border-t border-[var(--panel-border)] pt-3 md:grid-cols-2">
                      {filteredModules.length === 0 ? (
                        <p className="text-xs text-[var(--text-muted)] md:col-span-2">
                          No topics in this chapter match the selected level filter.
                        </p>
                      ) : (
                        filteredModules.map((m) => (
                          <div
                            key={m.id}
                            className="surface-solid flex min-w-0 flex-col gap-2 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3"
                          >
                            <div className="flex min-w-0 items-baseline justify-between gap-2">
                              <span className="readout text-[var(--accent)]">{m.id}</span>
                              <TopicCount itemIds={m.itemIds} label={`Module ${m.id} topics done`} />
                            </div>
                            <h3 className="text-sm font-medium leading-snug">{m.title}</h3>
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-faint)]">
                              <span>
                                {m.coreCount} core · {m.advCount} adv
                              </span>
                              <Link
                                href={m.notesHref}
                                className="inline-flex min-h-11 items-center font-medium text-[var(--accent)] hover:underline"
                              >
                                Read all {m.topics.length} as notes →
                              </Link>
                            </div>
                            <ul className="flex min-w-0 flex-col gap-0.5">
                              {m.topics.map((t) => (
                                <InlineTopicRow key={t.id} topic={t} onOpen={setDrawerTopicId} />
                              ))}
                            </ul>
                          </div>
                        ))
                      )}
                    </div>
                  ) : null}
                </Panel>
              </li>
            )
          }),
        ])}

        {finishPart && !q ? (
          <li key={finishPart.id} id={finishPart.id} className="mt-2 flex min-w-0 scroll-mt-24 flex-col gap-2">
            <span className="syl-mnode" aria-hidden="true">
              {finishPart.step}
            </span>
            <Panel className="flex min-w-0 flex-col gap-2 p-4">
              <p className="eyebrow">{finishPart.label}</p>
              <h2 className="text-lg font-semibold">{finishPart.title}</h2>
              <p className="course-measure text-sm text-[var(--text-muted)]">{finishPart.blurb}</p>
              <div className="flex min-w-0 flex-wrap gap-4 text-xs font-medium">
                <Link
                  href="/capstones"
                  className="inline-flex min-h-11 items-center text-[var(--accent)] hover:underline"
                >
                  Capstones &amp; interview loop →
                </Link>
                <Link
                  href="/job-market"
                  className="inline-flex min-h-11 items-center text-[var(--accent)] hover:underline"
                >
                  Job market &amp; postings →
                </Link>
              </div>
            </Panel>
          </li>
        ) : null}
      </ol>

      <TopicDrawer
        topicId={drawerTopicId}
        onSelectTopic={setDrawerTopicId}
        onClose={() => setDrawerTopicId(null)}
      />
    </div>
  )
}
