'use client'

import { useState } from 'react'
import { questionForProblem } from '@/lib/dsa/questions'
import type { DsaProblem } from '@/lib/content/schema'

function approachParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
}

export function hasDsaStudyMaterial(problem: DsaProblem): boolean {
  return Boolean(
    problem.signal ||
      problem.approach ||
      problem.complexity ||
      problem.solution ||
      (problem.followUps && problem.followUps.length > 0),
  )
}

/**
 * Expandable study panel for a single DSA problem:
 *   1. The question itself + concrete example + how interviewers frame it
 *      (so your brain tries to solve it before seeing the answer)
 *   2. Pattern signal, algorithmic approach, complexity, Python solution, and
 *      interviewer follow-ups (toggleable if you want to brainstorm first).
 */
export default function DsaApproachPanel({
  problem,
  id,
}: {
  problem: DsaProblem
  id?: string
}) {
  const [showSolution, setShowSolution] = useState(true)
  const question = questionForProblem(problem)

  return (
    <div
      id={id}
      data-testid={`dsa-approach-${problem.id}`}
      className="surface-solid flex min-w-0 flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3.5 text-sm"
    >
      <div className="flex min-w-0 flex-col gap-2 rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--panel-solid)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow text-[var(--accent)]">The question</p>
          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            aria-expanded={showSolution}
            data-testid={`dsa-toggle-solution-${problem.id}`}
            className="inline-flex min-h-11 cursor-pointer items-center text-xs text-[var(--accent)] hover:underline"
          >
            {showSolution ? 'Hide solution to think first' : 'Reveal intuition & solution'}
          </button>
        </div>

        <p className="min-w-0 leading-relaxed text-[var(--text)] [overflow-wrap:anywhere]">
          {question.statement}
        </p>

        {question.example ? (
          <p className="readout rounded-[var(--radius-sm)] border border-[var(--panel-border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
            Example: {question.example}
          </p>
        ) : null}

        <div className="flex min-w-0 flex-col gap-1 pt-0.5">
          <p className="eyebrow">How interviewers frame it</p>
          <ul className="ml-4 flex list-disc flex-col gap-1 text-xs leading-relaxed text-[var(--text-muted)]">
            {question.framings.map((framing) => (
              <li key={framing} className="min-w-0 [overflow-wrap:anywhere]">
                {framing}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {showSolution ? (
        <>
          {problem.signal ? (
            <div className="flex min-w-0 flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--accent-line)] bg-[var(--accent-soft)] p-2.5">
              <p className="eyebrow text-[var(--accent)]">Pattern signal</p>
              <p className="min-w-0 leading-relaxed text-[var(--text)] [overflow-wrap:anywhere]">
                {problem.signal}
              </p>
            </div>
          ) : null}

          {problem.approach ? (
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="eyebrow">Algorithmic approach</p>
              {approachParagraphs(problem.approach).map((para) => (
                <p
                  key={para}
                  className="min-w-0 leading-relaxed text-[var(--text)] [overflow-wrap:anywhere]"
                >
                  {para}
                </p>
              ))}
            </div>
          ) : null}

          {problem.complexity ? (
            <div className="grid min-w-0 gap-2 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-2.5">
                <p className="eyebrow text-[var(--positive)]">Time complexity</p>
                <p className="min-w-0 text-xs leading-relaxed text-[var(--text-muted)] [overflow-wrap:anywhere]">
                  {problem.complexity.time}
                </p>
              </div>
              <div className="flex min-w-0 flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-2.5">
                <p className="eyebrow text-[var(--accent)]">Space complexity</p>
                <p className="min-w-0 text-xs leading-relaxed text-[var(--text-muted)] [overflow-wrap:anywhere]">
                  {problem.complexity.space}
                </p>
              </div>
            </div>
          ) : null}

          {problem.solution ? (
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="eyebrow">Python solution</p>
              <pre className="code-block overflow-x-auto text-xs leading-relaxed">
                <code>{problem.solution}</code>
              </pre>
            </div>
          ) : null}

          {problem.followUps && problem.followUps.length > 0 ? (
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="eyebrow">Interview follow-ups</p>
              <ul className="ml-4 flex list-disc flex-col gap-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {problem.followUps.map((f) => (
                  <li key={f} className="min-w-0 [overflow-wrap:anywhere]">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
