'use client'

import { useState } from 'react'
import Input from '../ui/Input'
import Tag from '../ui/Tag'
import ChipFilter from './TrackFilter'
import type { Track } from '@/lib/syllabus/data'

interface Posting {
  company: string
  role: string
  url: string
  track: Track
}

interface Source {
  company: string
  report: string
  url: string
  track: Track
  year: string
}

type TrackFilterValue = 'all' | 'aie' | 'fde'

const TRACK_OPTIONS: { value: TrackFilterValue; label: string }[] = [
  { value: 'all', label: 'Both' },
  { value: 'aie', label: 'AI Engineer' },
  { value: 'fde', label: 'FDE' },
]

const SHORT: Record<Track, string> = { core: 'Both', aie: 'AI Engineer', fde: 'FDE' }

function matches(text: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  return q === '' || text.toLowerCase().includes(q)
}

/**
 * The postings the syllabus was built from, and the interview reports behind
 * the loop counts. A list rather than a table: at 320px a three-column table
 * of long role names is a sideways scroll, a list is not.
 */
export default function JobTables({ postings, sources }: { postings: Posting[]; sources: Source[] }) {
  const [query, setQuery] = useState('')
  const [track, setTrack] = useState<TrackFilterValue>('all')

  const shownPostings = postings.filter(
    (p) => (track === 'all' || p.track === track) && matches(`${p.company} ${p.role}`, query),
  )
  const shownSources = sources.filter(
    (s) => (track === 'all' || s.track === track) && matches(`${s.company} ${s.report}`, query),
  )

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-3">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="eyebrow">Search postings and reports</span>
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Company or role, e.g. Palantir"
            autoComplete="off"
          />
        </label>
        <ChipFilter label="Track" options={TRACK_OPTIONS} value={track} onChange={setTrack} />
      </div>

      <section aria-labelledby="postings" className="flex min-w-0 flex-col gap-2">
        <h2 id="postings" className="flex min-w-0 items-baseline justify-between gap-3">
          <span>Job descriptions analysed</span>
          <span className="readout text-[var(--text-muted)]" data-testid="postings-count">
            {shownPostings.length} of {postings.length}
          </span>
        </h2>
        <ul className="panel flex min-w-0 flex-col divide-y divide-[var(--panel-border)] p-1">
          {shownPostings.map((p) => (
            <li key={p.url + p.role} className="min-w-0">
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 rounded-[var(--radius-sm)] px-3 py-2.5 hover:bg-[var(--accent-soft)]"
              >
                <span className="text-sm font-medium">{p.company}</span>
                <span className="min-w-0 flex-1 text-sm text-[var(--accent)]">{p.role}</span>
                <Tag variant="outline">{SHORT[p.track]}</Tag>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sources" className="flex min-w-0 flex-col gap-2">
        <h2 id="sources" className="flex min-w-0 items-baseline justify-between gap-3">
          <span>Interview-report sources</span>
          <span className="readout text-[var(--text-muted)]">
            {shownSources.length} of {sources.length}
          </span>
        </h2>
        <ul className="panel flex min-w-0 flex-col divide-y divide-[var(--panel-border)] p-1">
          {shownSources.map((s) => (
            <li key={s.url + s.report} className="min-w-0">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 rounded-[var(--radius-sm)] px-3 py-2.5 hover:bg-[var(--accent-soft)]"
              >
                <span className="text-sm font-medium">{s.company}</span>
                <span className="min-w-0 flex-1 text-sm text-[var(--accent)]">{s.report}</span>
                <Tag variant="outline">
                  {SHORT[s.track]}
                  {s.year ? ` · ${s.year}` : ''}
                </Tag>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
