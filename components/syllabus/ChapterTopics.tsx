'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import Panel from '../ui/Panel'
import Tag from '../ui/Tag'
import ChipFilter from './TrackFilter'
import { TopicCount } from './progress'
import type { Level } from '@/lib/syllabus/data'

export interface TopicRowData {
  id: string
  title: string
  level: Level
  href: string
  itemId: string
}

export interface ModuleData {
  id: string
  title: string
  notesHref: string
  topics: TopicRowData[]
}

type LevelFilter = 'all' | Level

const LEVEL_OPTIONS: { value: LevelFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'core', label: 'Core' },
  { value: 'adv', label: 'Advanced' },
]

/**
 * One topic: a tick you can hit without opening it, and the title, which
 * opens the article. Two targets side by side rather than a link inside a
 * label, which is invalid and makes the whole row ambiguous to a tap.
 */
function TopicRow({ topic }: { topic: TopicRowData }) {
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
        {/* The same tick as `Checkbox`, so a done topic looks done everywhere. */}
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
      <Link
        href={topic.href}
        className="flex min-h-11 min-w-0 flex-1 items-baseline gap-2.5 rounded-[var(--radius-sm)] px-1 py-2.5 text-sm transition-colors hover:bg-[var(--accent-soft)]"
      >
        <span className="readout shrink-0 text-[var(--text-faint)]">{topic.id}</span>
        <span className={done ? 'min-w-0 text-[var(--text-muted)] line-through' : 'min-w-0'}>{topic.title}</span>
        {topic.level === 'adv' ? (
          <Tag variant="outline" className="ml-auto self-center">
            Adv
          </Tag>
        ) : null}
      </Link>
    </li>
  )
}

export default function ChapterTopics({ modules }: { modules: ModuleData[] }) {
  const [level, setLevel] = useState<LevelFilter>('all')

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ChipFilter label="Level" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />

      {modules.map((m) => {
        const topics = level === 'all' ? m.topics : m.topics.filter((t) => t.level === level)
        if (topics.length === 0) return null
        return (
          <Panel key={m.id} id={`m-${m.id.replace('.', '-')}`} className="flex min-w-0 scroll-mt-24 flex-col gap-1 p-3 md:p-4">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 pb-1">
              <h2 className="min-w-0 text-base">
                <span className="readout mr-2 text-[var(--accent)]">{m.id}</span>
                {m.title}
              </h2>
              <span className="flex shrink-0 items-center gap-2">
                <TopicCount itemIds={m.topics.map((t) => t.itemId)} label={`Module ${m.id} topics done`} />
                <Link
                  href={m.notesHref}
                  className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-2 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                  aria-label={`Read module ${m.id} ${m.title} as notes`}
                >
                  Read as notes
                </Link>
              </span>
            </div>
            <ul className="flex min-w-0 flex-col">
              {topics.map((t) => (
                <TopicRow key={t.id} topic={t} />
              ))}
            </ul>
          </Panel>
        )
      })}
    </div>
  )
}
