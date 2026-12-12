import { cx } from './ui/cx'

interface LeetCodeLinkProps {
  url: string
  number: number
  problemName: string
  className?: string
}

/**
 * Outbound link pill to a LeetCode problem (`LC <n> ↗`). Meets the 44px touch
 * target minimum and keeps the accessible name strictly `LC <n>` via
 * `aria-hidden` on the arrow glyph.
 */
export default function LeetCodeLink({
  url,
  number,
  problemName,
  className,
}: LeetCodeLinkProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={`Open ${problemName} (LC ${number}) on LeetCode`}
      className={cx(
        'readout inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent-line)] bg-[var(--accent-soft)] px-2.5 text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]',
        className,
      )}
    >
      <span>LC {number}</span>
      <span aria-hidden="true">↗</span>
    </a>
  )
}
