'use client'

import { useId, useState } from 'react'
import type { DsaProblem } from '@/lib/content/schema'
import Checkbox from './Checkbox'
import DsaApproachPanel, { hasDsaStudyMaterial } from './DsaApproachPanel'
import LeetCodeLink from './LeetCodeLink'

const DIFFICULTY_COLOR: Record<DsaProblem['difficulty'], string> = {
  easy: 'var(--positive)',
  medium: 'var(--warning)',
  hard: 'var(--danger)',
}

const COMPANY_LABEL: Record<string, string> = {
  google: 'Google',
  meta: 'Meta',
  amazon: 'Amazon',
}

/**
 * The problem rows for a pattern page or the all-questions DSA panel.
 * Each problem has its completion checkbox, difficulty/company/core tags,
 * clickable LeetCode link (`LC <n> ↗`), and an expandable panel containing its
 * signal, algorithmic approach, complexity analysis, Python solution, and follow-ups.
 */
export default function ProblemList({ problems }: { problems: DsaProblem[] }) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const panelBase = useId()

  const studyProblems = problems.filter(hasDsaStudyMaterial)
  const allRevealed =
    studyProblems.length > 0 && studyProblems.every((p) => Boolean(revealed[p.id]))

  function toggleOne(id: string) {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function toggleAll() {
    setRevealed(
      allRevealed ? {} : Object.fromEntries(studyProblems.map((p) => [p.id, true])),
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {studyProblems.length > 0 ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleAll}
            data-testid="dsa-reveal-all"
            className="btn btn-quiet readout min-h-11 shrink-0"
          >
            {allRevealed ? 'Hide all approaches' : 'Reveal all approaches'}
          </button>
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <ul className="flex min-w-0 flex-col gap-1.5">
          {problems.map((problem) => {
            const hasStudy = hasDsaStudyMaterial(problem)
            const isOpen = hasStudy && Boolean(revealed[problem.id])
            const panelId = `${panelBase}-${problem.id}`

            return (
              <li
                key={problem.id}
                className="panel grid min-w-0 grid-cols-1 gap-2 px-3 py-1.5 md:grid-cols-[1fr_auto] md:items-center md:gap-x-4 md:gap-y-2"
              >
                <Checkbox itemId={problem.id} label={problem.name} />

                <div className="flex min-w-0 flex-wrap items-center gap-1.5 md:justify-end">
                  <span
                    className="readout shrink-0 font-medium capitalize"
                    style={{ color: DIFFICULTY_COLOR[problem.difficulty] }}
                  >
                    {problem.difficulty}
                  </span>
                  {problem.companies.map((company) => (
                    <span key={company} className="tag tag-outline">
                      {COMPANY_LABEL[company] ?? company}
                    </span>
                  ))}
                  {problem.core ? <span className="tag tag-accent">Core</span> : null}
                  {hasStudy ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleOne(problem.id)}
                      className="btn btn-quiet readout min-h-11 shrink-0 px-2.5 text-[var(--accent)]"
                    >
                      {isOpen ? 'Hide approach ▲' : 'Approach ▼'}
                    </button>
                  ) : null}
                  <LeetCodeLink
                    url={problem.url}
                    number={problem.leetcodeNumber}
                    problemName={problem.name}
                  />
                  <span className="readout shrink-0 text-[var(--text-faint)]">
                    {problem.minutes}m
                  </span>
                </div>

                {isOpen ? (
                  <div className="min-w-0 pb-1.5 md:col-span-2">
                    <DsaApproachPanel id={panelId} problem={problem} />
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
