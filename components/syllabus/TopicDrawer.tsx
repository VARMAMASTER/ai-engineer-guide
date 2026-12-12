'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Checkbox from '@/components/Checkbox'
import CourseProse from '@/components/CourseProse'
import { useModalOverlay } from '@/components/ui/Dialog'
import Tag from '@/components/ui/Tag'
import type { CourseBlock } from '@/lib/courses/render'
import { LEVEL_LABEL, topicHref, topicItemId, topicSlug, type Level } from '@/lib/syllabus/data'
import type { Resource } from '@/lib/syllabus/articles'
import { useQuickRevision } from './QuickRevisionProse'

interface TopicPayload {
  id: string
  title: string
  level: Level
  moduleId: string
  moduleTitle: string
  chapterN: number
  chapterTitle: string
  blocks: CourseBlock[]
  resources: { own: Resource[]; module: Resource[] }
  prev: { id: string; title: string } | null
  next: { id: string; title: string } | null
}

function DrawerResources({ items }: { items: Resource[] }) {
  return (
    <ul className="flex min-w-0 flex-col gap-1">
      {items.map(([kind, title, url, note]) => (
        <li key={url + title} className="min-w-0">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 min-w-0 flex-col gap-0.5 rounded-[var(--radius-sm)] px-2 py-2 transition-colors hover:bg-[var(--accent-soft)]"
          >
            <span className="flex min-w-0 items-baseline gap-2">
              <Tag variant="outline" className="self-center">
                {kind}
              </Tag>
              <span className="min-w-0 text-sm font-medium text-[var(--accent)]">{title}</span>
            </span>
            {note ? <span className="text-xs leading-snug text-[var(--text-muted)]">{note}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * Slide-over reading drawer for `/syllabus` matching the source HTML's `#rd`.
 * Uses `<h2>` so the route keeps a single `<h1>` at all times.
 */
export default function TopicDrawer({
  topicId,
  onSelectTopic,
  onClose,
}: {
  topicId: string | null
  onSelectTopic: (id: string) => void
  onClose: () => void
}) {
  const open = topicId !== null
  const { panelRef, ready } = useModalOverlay(open, onClose)
  const titleId = useId()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [quickRev, toggleQuickRev] = useQuickRevision()
  const [data, setData] = useState<TopicPayload | null>(null)
  const [error, setError] = useState<{ id: string; message: string } | null>(null)

  const activeData = topicId && data?.id === topicId ? data : null
  const activeError = topicId && error?.id === topicId ? error.message : null
  const loading = Boolean(topicId && !activeData && !activeError)

  useEffect(() => {
    if (!topicId) return
    let live = true
    void (async () => {
      try {
        const res = await fetch(`/api/syllabus/topic/${topicSlug(topicId)}`)
        if (!res.ok) throw new Error('Could not load topic article.')
        const payload = (await res.json()) as TopicPayload
        if (!live) return
        setData(payload)
        setError(null)
        if (scrollRef.current) scrollRef.current.scrollTop = 0
      } catch (err) {
        if (live) {
          setError({
            id: topicId,
            message: err instanceof Error ? err.message : 'Could not load topic article.',
          })
        }
      }
    })()
    return () => {
      live = false
    }
  }, [topicId])

  useEffect(() => {
    if (!open || !activeData) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && activeData.prev) onSelectTopic(activeData.prev.id)
      if (e.key === 'ArrowRight' && activeData.next) onSelectTopic(activeData.next.id)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, activeData, onSelectTopic])

  if (!ready || !topicId) return null

  return createPortal(
    <div data-overlay="" className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[var(--ground)]/75 motion-safe:transition-opacity"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-testid="topic-drawer"
        className="raised relative flex h-dvh w-full max-w-3xl flex-col rounded-none border-y-0 border-r-0 focus:outline-none"
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-[var(--panel-border)] px-3 py-2.5 md:px-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn btn-quiet min-h-11 min-w-11 shrink-0 px-0"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4">
              <path
                d="M5 5l10 10M15 5L5 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <p className="min-w-0 flex-1 truncate text-xs text-[var(--text-muted)]">
            {activeData
              ? `Ch ${activeData.chapterN} · ${activeData.chapterTitle} › ${activeData.moduleId} ${activeData.moduleTitle}`
              : topicId}
          </p>

          <button
            type="button"
            onClick={toggleQuickRev}
            aria-pressed={quickRev}
            data-active={quickRev ? 'true' : 'false'}
            data-testid="drawer-quick-rev"
            title="Show only TL;DR, key points and interview questions"
            className="chip shrink-0"
          >
            Quick revision
          </button>
        </header>

        <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-8">
          <div className="mx-auto flex max-w-[68ch] min-w-0 flex-col gap-5">
            {loading ? (
              <div className="flex flex-col gap-3">
                <h2 id={titleId} className="course-title">
                  Loading {topicId}…
                </h2>
                <div className="skeleton h-20 w-full rounded-[var(--radius-sm)]" />
                <div className="skeleton h-40 w-full rounded-[var(--radius-sm)]" />
              </div>
            ) : activeError ? (
              <div className="flex flex-col gap-3">
                <h2 id={titleId} className="course-title">
                  Topic {topicId}
                </h2>
                <p role="alert" className="field-error">
                  {activeError}
                </p>
                <Link href={topicHref(topicId)} className="btn btn-accent self-start">
                  Open full page
                </Link>
              </div>
            ) : activeData ? (
              <>
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <Tag className="readout">{activeData.id}</Tag>
                    <Tag variant={activeData.level === 'adv' ? 'outline' : 'accent'}>
                      {LEVEL_LABEL[activeData.level]}
                    </Tag>
                    <Link
                      href={topicHref(activeData.id)}
                      className="ml-auto text-xs font-medium text-[var(--accent)] underline underline-offset-4"
                    >
                      Open full page
                    </Link>
                  </div>
                  <h2 id={titleId} className="course-title text-xl md:text-2xl">
                    {activeData.title}
                  </h2>
                </div>

                <CourseProse
                  blocks={activeData.blocks}
                  className={quickRev ? 'quick-rev' : undefined}
                />

                {activeData.resources.own.length + activeData.resources.module.length > 0 ? (
                  <section
                    aria-labelledby="drawer-resources"
                    className="flex min-w-0 flex-col gap-2 border-t border-[var(--panel-border)] pt-4"
                  >
                    <h3 id="drawer-resources" className="eyebrow">
                      Resources
                    </h3>
                    {activeData.resources.own.length > 0 ? <DrawerResources items={activeData.resources.own} /> : null}
                    {activeData.resources.module.length > 0 ? (
                      <>
                        {activeData.resources.own.length > 0 ? (
                          <p className="eyebrow mt-2">For the whole module</p>
                        ) : null}
                        <DrawerResources items={activeData.resources.module} />
                      </>
                    ) : null}
                  </section>
                ) : null}

                <div className="border-t border-[var(--panel-border)] pt-2">
                  <Checkbox
                    itemId={topicItemId(activeData.id)}
                    label="Mark this topic as done"
                    labelText={`Mark ${activeData.id} ${activeData.title} as done`}
                  />
                </div>
              </>
            ) : null}
          </div>
        </div>

        <footer className="grid shrink-0 grid-cols-2 gap-2 border-t border-[var(--panel-border)] px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:px-5">
          <button
            type="button"
            disabled={!activeData?.prev}
            onClick={() => activeData?.prev && onSelectTopic(activeData.prev.id)}
            className="surface-solid flex min-h-11 min-w-0 flex-col items-start justify-center rounded-[var(--radius-sm)] border border-[var(--panel-border)] px-3 py-1.5 text-left transition-colors hover:border-[var(--accent-line)] disabled:opacity-40"
          >
            <span className="eyebrow text-[var(--accent)]">← Previous</span>
            <span className="w-full truncate text-xs text-[var(--text-muted)]">
              {activeData?.prev ? `${activeData.prev.id} ${activeData.prev.title}` : 'Start of syllabus'}
            </span>
          </button>
          <button
            type="button"
            disabled={!activeData?.next}
            onClick={() => activeData?.next && onSelectTopic(activeData.next.id)}
            className="surface-solid flex min-h-11 min-w-0 flex-col items-end justify-center rounded-[var(--radius-sm)] border border-[var(--panel-border)] px-3 py-1.5 text-right transition-colors hover:border-[var(--accent-line)] disabled:opacity-40"
          >
            <span className="eyebrow text-[var(--accent)]">Next →</span>
            <span className="w-full truncate text-xs text-[var(--text-muted)]">
              {activeData?.next ? `${activeData.next.id} ${activeData.next.title}` : 'End of syllabus'}
            </span>
          </button>
        </footer>
      </aside>
    </div>,
    document.body,
  )
}
