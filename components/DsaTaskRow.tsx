'use client'

import { useId, useState, type ReactNode } from 'react'
import type { DsaProblem } from '@/lib/content/schema'
import DsaApproachPanel, { hasDsaStudyMaterial } from './DsaApproachPanel'
import LeetCodeLink from './LeetCodeLink'

/**
 * Wraps a daily/roadmap DSA task Checkbox alongside an Approach disclosure
 * toggle and a direct LeetCode link without nesting controls inside `<label>`.
 */
export default function DsaTaskRow({
  checkbox,
  problem,
}: {
  checkbox: ReactNode
  problem: DsaProblem
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const hasStudy = hasDsaStudyMaterial(problem)

  return (
    <div className="flex min-w-0 flex-col gap-2 py-0.5">
      <div className="grid min-w-0 grid-cols-1 items-center gap-1 md:grid-cols-[1fr_auto] md:gap-3">
        {checkbox}
        <div className="ml-9 flex min-w-0 flex-wrap items-center gap-1.5 md:ml-0 md:justify-end">
          {hasStudy ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
              className="btn btn-quiet readout min-h-11 shrink-0 px-2.5 text-[var(--accent)]"
            >
              {open ? 'Hide approach ▲' : 'Approach ▼'}
            </button>
          ) : null}
          <LeetCodeLink
            url={problem.url}
            number={problem.leetcodeNumber}
            problemName={problem.name}
          />
        </div>
      </div>
      {open ? <DsaApproachPanel id={panelId} problem={problem} /> : null}
    </div>
  )
}
