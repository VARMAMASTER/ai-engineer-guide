'use client'

import { useState } from 'react'
import Tag from '../ui/Tag'
import ChipFilter from './TrackFilter'

export interface BankQuestion {
  q: string
  likelihood: 'vl' | 'l' | 'p' | string
  round: 'screen' | 'technical' | 'deep' | 'senior' | string
  notes: { label: string; text: string }[]
}

export interface BankGroup {
  title: string
  intro: string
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

/**
 * The resume question bank, grouped by resume section, filterable by how
 * likely a question is and which round asks it — the same two filters as the
 * source syllabus. Groups without questions (how to use this, the top 20, the
 * resume fixes) are shown as they are and are not filtered.
 */
export default function QuestionBank({ bank }: { bank: Bank }) {
  const [lk, setLk] = useState<Lk>('all')
  const [rd, setRd] = useState<Rd>('all')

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
        return (
          <details key={g.title} className="panel min-w-0 p-4" open={Boolean(g.questions) || g.title.startsWith('How to')}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3">
              <span className="font-medium">{g.title}</span>
              {g.questions ? <span className="readout text-[var(--text-muted)]">{questions!.length}</span> : null}
            </summary>
            <div className="mt-2 flex min-w-0 flex-col gap-3">
              {g.intro ? <p className="text-sm text-[var(--text-muted)]">{g.intro}</p> : null}

              {questions ? (
                <ul className="flex min-w-0 flex-col gap-3">
                  {questions.map((q) => (
                    <li key={q.q} className="flex min-w-0 flex-col gap-1.5 border-t border-[var(--panel-border)] pt-3">
                      <p className="font-medium">&ldquo;{q.q}&rdquo;</p>
                      <span className="flex min-w-0 flex-wrap gap-1.5">
                        <Tag variant={q.likelihood === 'vl' ? 'accent' : 'outline'}>
                          {LIKELIHOOD[q.likelihood] ?? q.likelihood}
                        </Tag>
                        <Tag>{ROUND[q.round] ?? q.round}</Tag>
                      </span>
                      {q.notes.map((n) => (
                        <p key={n.label} className="text-sm">
                          <span className="eyebrow mr-2">{n.label}</span>
                          <span className="text-[var(--text-muted)]">{n.text}</span>
                        </p>
                      ))}
                    </li>
                  ))}
                </ul>
              ) : null}

              {g.list ? (
                <ol className="ml-5 flex list-decimal flex-col gap-1.5 text-sm">
                  {g.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              ) : null}

              {g.checklist ? (
                <ul className="ml-5 flex list-disc flex-col gap-1.5 text-sm">
                  {g.checklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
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
