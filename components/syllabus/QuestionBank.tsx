'use client'

import { useState, useSyncExternalStore } from 'react'
import { safeGet, safeSet } from '@/lib/progress/storage'
import Tag from '../ui/Tag'
import ChipFilter from './TrackFilter'

const FIXES_KEY = 'aeg.qb.fixes.v1'

export interface BankQuestion {
  q: string
  likelihood: 'vl' | 'l' | 'p' | string
  round: 'screen' | 'technical' | 'deep' | 'senior' | string
  section?: string
  notes: { label: string; text: string }[]
}

export interface BankGroup {
  title: string
  intro: string
  intros?: string[]
  questions?: BankQuestion[]
  list?: string[]
  checklist?: string[]
  table?: string[][]
  legend?: string[]
}

export interface Bank {
  title: string
  intro: string[]
  groups: BankGroup[]
}

const LIKELIHOOD: Record<string, string> = { vl: 'Very likely', l: 'Likely', p: 'Possible' }
const ROUND: Record<string, string> = {
  screen: 'Screen',
  technical: 'Technical',
  deep: 'Deep dive',
  senior: 'Senior / HM',
}

type Lk = 'all' | 'vl' | 'l' | 'p'
type Rd = 'all' | 'screen' | 'technical' | 'deep' | 'senior'

function groupBySection(questions: BankQuestion[]): { section: string; items: BankQuestion[] }[] {
  const buckets: { section: string; items: BankQuestion[] }[] = []
  const byName = new Map<string, BankQuestion[]>()
  for (const q of questions) {
    const key = q.section ?? ''
    let list = byName.get(key)
    if (!list) {
      list = []
      byName.set(key, list)
      buckets.push({ section: key, items: list })
    }
    list.push(q)
  }
  return buckets
}

function parseFixes(raw: string): Record<string, boolean> {
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, boolean> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === true) out[k] = true
    }
    return out
  } catch {
    return {}
  }
}

const EMPTY_FIXES: Record<string, boolean> = {}
const fixListeners = new Set<() => void>()
let cachedFixesRaw: string | null = null
let cachedFixes: Record<string, boolean> = EMPTY_FIXES

function getFixesSnapshot(): Record<string, boolean> {
  const raw = safeGet(FIXES_KEY) ?? ''
  if (raw === cachedFixesRaw) return cachedFixes
  cachedFixesRaw = raw
  cachedFixes = parseFixes(raw)
  return cachedFixes
}

function subscribeFixes(onChange: () => void): () => void {
  fixListeners.add(onChange)
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === FIXES_KEY) onChange()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    fixListeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/**
 * The resume question bank, grouped by resume section and sub-heading (`section`),
 * filterable by likelihood and interview round, with a localStorage-persisted
 * interactive checklist for resume fixes.
 */
export default function QuestionBank({ bank }: { bank: Bank }) {
  const [lk, setLk] = useState<Lk>('all')
  const [rd, setRd] = useState<Rd>('all')
  const fixes = useSyncExternalStore(subscribeFixes, getFixesSnapshot, () => EMPTY_FIXES)

  function toggleFix(item: string) {
    const next = { ...getFixesSnapshot() }
    if (next[item]) {
      delete next[item]
    } else {
      next[item] = true
    }
    safeSet(FIXES_KEY, JSON.stringify(next))
    for (const fn of fixListeners) fn()
  }

  const keep = (q: BankQuestion) => (lk === 'all' || q.likelihood === lk) && (rd === 'all' || q.round === rd)
  const total = bank.groups.reduce((n, g) => n + (g.questions?.length ?? 0), 0)
  const shown = bank.groups.reduce((n, g) => n + (g.questions?.filter(keep).length ?? 0), 0)

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="panel flex min-w-0 flex-col gap-3 p-4">
        <ChipFilter
          label="Likelihood"
          value={lk}
          onChange={setLk}
          options={[
            { value: 'all', label: 'All' },
            { value: 'vl', label: 'Very likely' },
            { value: 'l', label: 'Likely' },
            { value: 'p', label: 'Possible' },
          ]}
        />
        <ChipFilter
          label="Round"
          value={rd}
          onChange={setRd}
          options={[
            { value: 'all', label: 'All' },
            { value: 'screen', label: 'Screen' },
            { value: 'technical', label: 'Technical' },
            { value: 'deep', label: 'Deep dive' },
            { value: 'senior', label: 'Senior / HM' },
          ]}
        />
        <p className="readout text-[var(--text-muted)]" data-testid="bank-count">
          {shown} of {total} questions shown
        </p>
      </div>

      {bank.groups.map((g) => {
        const questions = g.questions?.filter(keep)
        if (g.questions && questions!.length === 0) return null
        const intros = g.intros && g.intros.length > 0 ? g.intros : g.intro ? [g.intro] : []
        const sections = questions ? groupBySection(questions) : []

        return (
          <details key={g.title} className="panel min-w-0 p-4" open={Boolean(g.questions) || g.title.startsWith('How to') || Boolean(g.checklist)}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3">
              <span className="font-medium">{g.title}</span>
              {g.questions ? <span className="readout text-[var(--text-muted)]">{questions!.length}</span> : null}
            </summary>
            <div className="mt-2 flex min-w-0 flex-col gap-3">
              {intros.map((para) => (
                <p key={para} className="course-measure text-sm text-[var(--text-muted)]">
                  {para}
                </p>
              ))}

              {sections.map((bucket) => (
                <div key={bucket.section || '_default'} className="flex min-w-0 flex-col gap-2">
                  {bucket.section ? (
                    <h3 className="mt-2 border-t border-[var(--panel-border)] pt-3 text-sm font-semibold text-[var(--accent)]">
                      {bucket.section}
                    </h3>
                  ) : null}
                  <ul className="grid min-w-0 gap-3 md:grid-cols-2">
                    {bucket.items.map((q) => (
                      <li
                        key={q.q}
                        className="surface-solid flex min-w-0 flex-col gap-2 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3.5"
                      >
                        <p className="font-medium">&ldquo;{q.q}&rdquo;</p>
                        <span className="flex min-w-0 flex-wrap gap-1.5">
                          <Tag variant={q.likelihood === 'vl' ? 'accent' : 'outline'}>
                            {LIKELIHOOD[q.likelihood] ?? q.likelihood}
                          </Tag>
                          <Tag>{ROUND[q.round] ?? q.round}</Tag>
                        </span>
                        {q.notes.map((n) => (
                          <p key={n.label} className="text-sm leading-relaxed">
                            <span className="eyebrow mr-2">{n.label}</span>
                            <span className="text-[var(--text-muted)]">{n.text}</span>
                          </p>
                        ))}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {g.list ? (
                <ol className="ml-5 flex list-decimal flex-col gap-1.5 text-sm">
                  {g.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              ) : null}

              {g.checklist ? (
                <ul className="flex min-w-0 flex-col gap-1">
                  {g.checklist.map((item) => {
                    const checked = Boolean(fixes[item])
                    return (
                      <li key={item} className="min-w-0">
                        <label className="flex min-h-11 min-w-0 cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] px-2 py-2 text-sm transition-colors hover:bg-[var(--accent-soft)]">
                          <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFix(item)}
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
                          <span className={checked ? 'text-[var(--text-muted)] line-through' : undefined}>
                            {item}
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              ) : null}

              {g.table ? (
                <div className="course-scroll" tabIndex={0} role="region" aria-label="Table, scrolls sideways">
                  <table className="course-table">
                    <thead>
                      <tr>
                        {g.table[0].map((c) => (
                          <th key={c}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {g.table.slice(1).map((row) => (
                        <tr key={row.join('|')}>
                          {row.map((c, i) => (
                            <td key={i}>{c}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {g.legend ? (
                <ul className="ml-5 flex list-disc flex-col gap-1 text-sm text-[var(--text-muted)]">
                  {g.legend.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </details>
        )
      })}
    </div>
  )
}
