'use client'

import Link from 'next/link'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import Panel from '../ui/Panel'
import { TopicMeter } from './progress'

/** `[id, title]`, in reading order. Compact because Today carries all 1,273. */
export type TopicStub = [id: string, title: string]

const hrefFor = (id: string) => `/syllabus/${id.split('.')[0]}/${id.replaceAll('.', '-')}`

/**
 * "Continue the syllabus" on Today: the first topic, in reading order, that
 * you have not ticked. Before hydration it shows the first topic, the same as
 * a visitor with no progress, so the server HTML and first render agree.
 */
export function ContinueSyllabus({ topics, chapters }: { topics: TopicStub[]; chapters: Record<string, string> }) {
  const hydrated = useHydrated()
  const nextIndex = useProgress((s) => topics.findIndex(([id]) => !s.completed[`syl-${id}`]))
  const index = hydrated ? nextIndex : 0
  const itemIds = topics.map(([id]) => `syl-${id}`)

  if (index === -1) {
    return (
      <Panel className="flex min-w-0 flex-col gap-2 p-4 md:p-5" data-testid="continue-syllabus">
        <h2 className="eyebrow">Syllabus</h2>
        <p className="font-medium">Every topic is done. Time for the capstones.</p>
        <Link href="/capstones" prefetch={false} className="btn btn-accent self-start">
          Capstones & loop
        </Link>
      </Panel>
    )
  }

  const [id, title] = topics[index]
  const chapter = id.split('.')[0]

  return (
    <Panel className="flex min-w-0 flex-col gap-3 p-4 md:p-5" data-testid="continue-syllabus">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="eyebrow">Continue the syllabus</h2>
        <p className="readout text-[var(--text-faint)]">
          Ch {chapter} · {chapters[chapter]}
        </p>
        <p className="font-medium">
          <span className="readout mr-2 text-[var(--accent)]">{id}</span>
          {title}
        </p>
      </div>
      <TopicMeter itemIds={itemIds} label="Syllabus topics done" />
      <div className="flex min-w-0 flex-wrap gap-3">
        {/* No prefetch: this card is not navigation, and a prefetch of a page
            nobody has opened is a guaranteed failed request when offline. */}
        <Link href={hrefFor(id)} prefetch={false} className="btn btn-accent">
          Read next topic
        </Link>
        <Link href="/syllabus" prefetch={false} className="btn btn-quiet">
          Timeline
        </Link>
      </div>
    </Panel>
  )
}

export interface PartProgress {
  id: string
  label: string
  title: string
  itemIds: string[]
}

/** On the Roadmap: how far through each part of the syllabus you are. */
export function SyllabusParts({ parts }: { parts: PartProgress[] }) {
  return (
    <Panel className="flex min-w-0 flex-col gap-4 p-4 md:p-5" data-testid="roadmap-syllabus">
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <h2>Syllabus</h2>
        <Link
          href="/syllabus"
          prefetch={false}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Open timeline
        </Link>
      </div>
      <ul className="grid min-w-0 gap-4 md:grid-cols-2">
        {parts.map((p) => (
          <li key={p.id} className="flex min-w-0 flex-col gap-1.5">
            <Link
              href={`/syllabus#${p.id}`}
              prefetch={false}
              className="inline-flex min-h-11 items-center text-sm hover:text-[var(--accent)]"
            >
              <span className="eyebrow mr-2">{p.label}</span>
              {p.title}
            </Link>
            <TopicMeter itemIds={p.itemIds} label={`${p.label} ${p.title} topics done`} />
          </li>
        ))}
      </ul>
    </Panel>
  )
}
