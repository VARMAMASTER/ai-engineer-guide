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
 * Expandable study panel for a single DSA problem: pattern signal,
 * algorithmic approach, time/space complexity with reasoning, Python solution,
 * and interviewer follow-ups. Uses styled eyebrow labels rather than headings
 * so it embeds cleanly under any heading depth.
 */
export default function DsaApproachPanel({
  problem,
  id,
}: {
  problem: DsaProblem
  id?: string
}) {
  return (
    <div
      id={id}
      data-testid={`dsa-approach-${problem.id}`}
      className="surface-solid flex min-w-0 flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--panel-border)] p-3.5 text-sm"
    >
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
    </div>
  )
}
