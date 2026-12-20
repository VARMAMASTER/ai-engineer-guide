'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import Meter from './Meter'
import ProblemList from './ProblemList'
import Button from './ui/Button'
import Input from './ui/Input'
import { content } from '@/lib/content/index'
import { striverDsaProblems } from '@/content/dsa-striver'
import { slugOf } from '@/lib/content/ids'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import type { DsaProblem } from '@/lib/content/schema'

type Filter = 'all' | 'core' | 'striver' | 'google' | 'meta' | 'amazon'

const STRIVER_IDS = new Set(striverDsaProblems.map((p) => p.id))

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Core (Blind 75)' },
  { id: 'striver', label: 'Striver Sheet' },
  { id: 'google', label: 'Google' },
  { id: 'meta', label: 'Meta' },
  { id: 'amazon', label: 'Amazon' },
]

function matchesFilter(problem: DsaProblem, filter: Filter): boolean {
  if (filter === 'all') return true
  if (filter === 'core') return problem.core
  if (filter === 'striver') return STRIVER_IDS.has(problem.id)
  return problem.companies.includes(filter)
}

/**
 * The DSA landing page: 18 pattern cards, a company/core filter, and a
 * summary line carrying the filtered total — the per-card counts alone can
 * never answer "how many core problems are there", so the total is spelled
 * out once, above the grid.
 */
export default function DsaIndex() {
  const [filter, setFilter] = useState<Filter>('all')
  const [showAll, setShowAll] = useState(false)
  const [showStriver, setShowStriver] = useState(false)
  const [query, setQuery] = useState('')
  const hydrated = useHydrated()
  const completed = useProgress((s) => s.completed)

  const patterns = useMemo(
    () => [...content.dsaPatterns].sort((a, b) => a.order - b.order),
    [],
  )

  const filteredProblems = useMemo(
    () => content.dsaProblems.filter((p) => matchesFilter(p, filter)),
    [filter],
  )
  const filteredTotal = filteredProblems.length

  const q = query.trim().toLowerCase()
  const searchedProblems = useMemo(() => {
    if (!q) return filteredProblems
    return filteredProblems.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        String(p.leetcodeNumber).includes(q) ||
        `lc ${p.leetcodeNumber}`.includes(q),
    )
  }, [filteredProblems, q])

  const listOpen = showAll || q.length > 0

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1>DSA Patterns</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          NeetCode 150 + Striver Sheet (170 problems), grouped into 18 patterns. Work through the
          core set first, then layer in the Striver Sheet and company-tagged problems.
        </p>
      </div>

      <p className="surface-solid p-4 text-sm text-[var(--text-muted)]">
        Company emphasis: Meta is about 40 percent arrays and strings, with heavy two pointers and
        sliding window and little DP. Google is about 35 percent graphs, with the most hards and
        frequent DP and topological sort. Amazon is about 30 percent trees, with BFS shortest
        path, intervals, and LRU cache, mostly mediums.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter problems">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className="chip"
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="readout text-sm text-[var(--text)]">
        {filteredTotal} problems
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {patterns.map((pattern) => {
          const patternProblems = content.dsaProblems.filter((p) => p.patternId === pattern.id)
          const shown = patternProblems.filter((p) => matchesFilter(p, filter))
          const coreCount = patternProblems.filter((p) => p.core).length
          const done = hydrated
            ? shown.filter((p) => Boolean(completed[p.id])).length
            : 0

          return (
            <Link
              key={pattern.id}
              href={`/dsa/${slugOf(pattern.id)}`}
              className="panel card flex min-w-0 flex-col gap-3 p-4"
            >
              <h2>{pattern.name}</h2>
              <p className="text-sm text-[var(--text-muted)]">
                <span className="readout text-[var(--text)]">{shown.length}</span> problems ·{' '}
                <span className="readout text-[var(--text)]">{coreCount}</span> core
              </p>
              <Meter label="Completed" done={done} target={shown.length} />
            </Link>
          )
        })}
      </div>

      <section aria-labelledby="dsa-striver-sheet" className="flex min-w-0 flex-col gap-3 border-t border-[var(--panel-border)] pt-6">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="dsa-striver-sheet">Striver Sheet</h2>
            <p className="text-sm text-[var(--text-muted)]">
              {striverDsaProblems.length} high-signal Striver SDE &amp; A2Z problems with full
              question framings, Python solutions, and complexity analysis.
            </p>
          </div>
          <Button
            variant="quiet"
            aria-expanded={showStriver || filter === 'striver'}
            onClick={() => setShowStriver((v) => !v)}
            data-testid="dsa-toggle-striver"
          >
            {showStriver || filter === 'striver'
              ? 'Hide Striver Sheet'
              : `Show Striver Sheet (${striverDsaProblems.length})`}
          </Button>
        </div>

        {showStriver || filter === 'striver' ? <ProblemList problems={striverDsaProblems} /> : null}
      </section>

      <section aria-labelledby="dsa-all-list" className="flex min-w-0 flex-col gap-3 border-t border-[var(--panel-border)] pt-6">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="dsa-all-list">All questions &amp; LeetCode links</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Open any problem directly on LeetCode without switching pages.
            </p>
          </div>
          <Button
            variant="quiet"
            aria-expanded={listOpen}
            onClick={() => setShowAll((v) => !v)}
            data-testid="dsa-toggle-all"
          >
            {listOpen ? 'Hide list' : `Show ${filteredTotal} questions`}
          </Button>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by question name or LeetCode number (e.g. 217, Two Sum)..."
            aria-label="Search DSA questions"
            className="min-w-0 flex-1"
          />
          {q ? (
            <Button variant="quiet" onClick={() => setQuery('')}>
              Clear
            </Button>
          ) : null}
        </div>

        {listOpen ? (
          searchedProblems.length === 0 ? (
            <p className="panel p-4 text-sm text-[var(--text-muted)]">
              No DSA questions match &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ProblemList problems={searchedProblems} />
          )
        ) : null}
      </section>
    </div>
  )
}
