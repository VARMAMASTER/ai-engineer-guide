'use client'

import Link from 'next/link'
import { useState } from 'react'
import Panel from '../ui/Panel'
import Tag from '../ui/Tag'
import ChipFilter from './TrackFilter'
import { TopicCount, TopicMeter } from './progress'
import type { Track } from '@/lib/syllabus/data'

export interface ChapterCard {
  n: number
  href: string
  title: string
  track: Track
  trackLabel: string
  priority: string
  episodes: string
  evidence: string
  topicCount: number
  core: number
  advanced: number
  moduleCount: number
  itemIds: string[]
}

export interface PartGroup {
  id: string
  label: string
  title: string
  blurb: string
  meta: string
  track: Track
  chapters: ChapterCard[]
}

type TrackFilterValue = 'all' | 'aie' | 'fde'

const TRACK_OPTIONS: { value: TrackFilterValue; label: string }[] = [
  { value: 'all', label: 'Both tracks' },
  { value: 'aie', label: 'AI Engineer' },
  { value: 'fde', label: 'FDE' },
]

/** A shared chapter belongs to both tracks; a track chapter only to its own. */
function shown(track: Track, filter: TrackFilterValue): boolean {
  return filter === 'all' || track === 'core' || track === filter
}

/**
 * The syllabus as the author laid it out: parts in order, chapters inside them.
 * Parts 1 to 3 are shared; 4A and 4B are the two tracks, and the filter hides
 * the one you are not on.
 */
export default function SyllabusTimeline({ parts, allItemIds }: { parts: PartGroup[]; allItemIds: string[] }) {
  const [track, setTrack] = useState<TrackFilterValue>('all')

  const visible = parts
    .map((p) => ({ ...p, chapters: p.chapters.filter((c) => shown(c.track, track)) }))
    .filter((p) => p.chapters.length > 0)
  const visibleIds = visible.flatMap((p) => p.chapters.flatMap((c) => c.itemIds))

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Panel className="flex min-w-0 flex-col gap-4 p-4 md:p-5">
        <ChipFilter label="Track" options={TRACK_OPTIONS} value={track} onChange={setTrack} />
        <TopicMeter
          itemIds={track === 'all' ? allItemIds : visibleIds}
          label={track === 'all' ? 'Syllabus topics done' : `${TRACK_OPTIONS.find((o) => o.value === track)?.label} path topics done`}
        />
      </Panel>

      <ol className="flex min-w-0 flex-col gap-8" data-testid="syllabus-parts">
        {visible.map((part) => (
          <li key={part.id} id={part.id} className="flex min-w-0 scroll-mt-24 flex-col gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <p className="eyebrow">{part.label}</p>
              <h2>{part.title}</h2>
              <p className="course-measure text-sm text-[var(--text-muted)]">{part.blurb}</p>
              <p className="readout text-[var(--text-faint)]">{part.meta}</p>
            </div>

            <ul className="grid min-w-0 gap-3 md:grid-cols-2">
              {part.chapters.map((c) => (
                <li key={c.n} className="min-w-0" data-chapter={c.n} data-track={c.track}>
                  <Link
                    href={c.href}
                    className="panel card flex h-full min-h-11 min-w-0 flex-col gap-2.5 p-4"
                  >
                    <span className="flex min-w-0 items-baseline justify-between gap-3">
                      <span className="readout text-[var(--accent)]">
                        CH {String(c.n).padStart(2, '0')}
                      </span>
                      <TopicCount itemIds={c.itemIds} label={`Chapter ${c.n} topics done`} />
                    </span>
                    <span className="font-medium">{c.title}</span>
                    <span className="flex min-w-0 flex-wrap gap-1.5">
                      {c.priority ? <Tag variant="accent">{c.priority}</Tag> : null}
                      <Tag variant="outline">{c.trackLabel}</Tag>
                      <Tag>
                        {c.core} core · {c.advanced} adv
                      </Tag>
                    </span>
                    {c.evidence ? (
                      <span className="text-xs leading-snug text-[var(--text-muted)]">{c.evidence}</span>
                    ) : null}
                    <span className="readout mt-auto text-[var(--text-faint)]">
                      {c.moduleCount} modules · {c.topicCount} topics{c.episodes ? ` · ${c.episodes}` : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}
