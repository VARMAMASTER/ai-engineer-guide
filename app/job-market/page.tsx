import JobTables from '@/components/syllabus/JobTables'
import Panel from '@/components/ui/Panel'
import { SYLLABUS, type Bar } from '@/lib/syllabus/data'

export const metadata = {
  title: 'Job market | Syllabus | Unyfide',
  description: 'What 129 AI Engineer and FDE job descriptions and 110 interview reports actually ask for.',
}

/** A share like `83%` or a count like `26 (14)` → a bar width out of `max`. */
function width(value: string, max: number): number {
  const n = Number.parseFloat(value)
  return Number.isFinite(n) && max > 0 ? Math.max(2, Math.min(100, (n / max) * 100)) : 0
}

function BarRows({
  rows,
  series,
  max,
}: {
  rows: Bar[]
  series: { name: string; color: string }[]
  max: number
}) {
  return (
    <ul className="flex min-w-0 flex-col gap-3">
      {rows.map((row) => (
        <li key={row.label} className="flex min-w-0 flex-col gap-1">
          <span className="text-sm">{row.label}</span>
          {row.values.map((v, i) => (
            <span key={series[i]?.name ?? i} className="flex min-w-0 items-center gap-2">
              <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--track)]">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${width(v, max)}%`, background: series[i]?.color }}
                />
              </span>
              <span className="readout w-16 shrink-0 text-right text-[var(--text-muted)]">
                <span className="sr-only">{series[i]?.name}: </span>
                {v}
              </span>
            </span>
          ))}
        </li>
      ))}
    </ul>
  )
}

const FDE = { name: 'FDE', color: 'var(--accent)' }
const AIE = { name: 'AI Engineer', color: 'var(--text-muted)' }

export default function JobMarketPage() {
  const { overview, jobs } = SYLLABUS
  const maxCount = Math.max(
    ...overview.interviews.loops.flatMap((l) => l.rows.map((r) => Number.parseFloat(r.values[0]) || 0)),
  )

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex min-w-0 flex-col gap-1">
        <h1>Job market</h1>
        <p className="course-measure text-sm text-[var(--text-muted)]">
          {jobs.intro} Companies: {jobs.companies.join(', ')}.
        </p>
      </div>

      <section aria-labelledby="findings" className="flex min-w-0 flex-col gap-3">
        <h2 id="findings">What the job descriptions say</h2>
        <ul className="grid min-w-0 gap-3 md:grid-cols-2">
          {overview.findings.map((f) => (
            <li key={f.figure} className="panel flex min-w-0 flex-col gap-1 p-4">
              <span className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--accent)]">
                {f.figure}
              </span>
              <span className="text-sm text-[var(--text-muted)]">{f.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="skills" className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="skills">Skill frequency by track</h2>
          <p className="course-measure text-sm text-[var(--text-muted)]">{overview.skills.intro}</p>
        </div>
        <Panel className="flex min-w-0 flex-col gap-4 p-4">
          <p className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
            {[FDE, AIE].map((s, i) => (
              <span key={s.name} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-4 rounded-full" style={{ background: s.color }} />
                {overview.skills.legend[i] ?? s.name}
              </span>
            ))}
          </p>
          <BarRows rows={overview.skills.rows} series={[FDE, AIE]} max={100} />
          <p className="text-xs text-[var(--text-faint)]">{overview.skills.note}</p>
        </Panel>
      </section>

      <section aria-labelledby="interviews" className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="interviews">What interviews actually ask</h2>
          <p className="course-measure text-sm text-[var(--text-muted)]">{overview.interviews.intro}</p>
        </div>
        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          {overview.interviews.loops.map((loop) => (
            <Panel key={loop.title} className="flex min-w-0 flex-col gap-3 p-4">
              <h3 className="text-base">{loop.title}</h3>
              <BarRows
                rows={loop.rows}
                series={[loop.track === 'fde' ? FDE : AIE]}
                max={maxCount}
              />
            </Panel>
          ))}
        </div>
        <p className="course-measure text-xs text-[var(--text-faint)]">{overview.interviews.note}</p>
      </section>

      <JobTables postings={jobs.postings} sources={jobs.sources} />

      {overview.footerNote ? (
        <footer className="border-t border-[var(--panel-border)] pt-4">
          <p className="course-measure text-xs leading-relaxed text-[var(--text-muted)]">
            {overview.footerNote}
          </p>
        </footer>
      ) : null}
    </div>
  )
}
