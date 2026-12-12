import Panel from '@/components/ui/Panel'
import Tag from '@/components/ui/Tag'
import { cx } from '@/components/ui/cx'
import { SYLLABUS, TRACK_LABEL, type Track } from '@/lib/syllabus/data'

export const metadata = {
  title: 'Capstones & interview loop | Syllabus | Unyfide',
  description: 'The portfolio projects that close the syllabus, and the interview rounds each chapter prepares you for.',
}

function trackTopBorder(track: Track): string | undefined {
  if (track === 'aie') return 'border-t-2 border-t-[var(--accent)]'
  if (track === 'fde') return 'border-t-2 border-t-[var(--warning)]'
  return undefined
}

function seasonBadge(season: string, index: number): string {
  const digits = season.replace(/\D+/g, '')
  return digits ? `S${digits}` : `S${index + 1}`
}

export default function CapstonesPage() {
  const { capstones, capstonesIntro, loop, loopIntro, youtube, youtubeIntro } = SYLLABUS

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex min-w-0 flex-col gap-1">
        <h1>Capstones &amp; interview loop</h1>
        <p className="course-measure text-sm text-[var(--text-muted)]">{capstonesIntro}</p>
      </div>

      <section aria-labelledby="capstone-projects" className="flex min-w-0 flex-col gap-3">
        <h2 id="capstone-projects">Capstone projects</h2>
        <ul className="grid min-w-0 gap-3 md:grid-cols-2">
          {capstones.map((c) => (
            <li key={c.n} className="min-w-0">
              <Panel className={cx('flex h-full min-w-0 flex-col gap-2.5 p-4', trackTopBorder(c.track))}>
                <span className="flex min-w-0 items-baseline justify-between gap-3">
                  <span className="readout text-[var(--accent)]">CAPSTONE {c.n}</span>
                  <Tag variant="outline">{TRACK_LABEL[c.track]}</Tag>
                </span>
                <h3 className="text-base">{c.title}</h3>
                <p className="text-sm text-[var(--text-muted)]">{c.text}</p>
                <p className="readout mt-auto text-[var(--text-faint)]">{c.chapters}</p>
              </Panel>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="interview-loop" className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="interview-loop">The interview loop</h2>
          <p className="course-measure text-sm text-[var(--text-muted)]">{loopIntro}</p>
        </div>
        <ol className="syl-htl">
          {loop.map((step) => (
            <li key={step.n} className="flex min-w-0 gap-3 md:flex-col">
              <span className="syl-hdot" aria-hidden="true">
                {step.n}
              </span>
              <Panel
                className={cx(
                  'flex flex-1 min-w-0 flex-col gap-1.5 break-words p-3.5',
                  trackTopBorder(step.track),
                )}
              >
                <span className="flex min-w-0 flex-wrap items-baseline gap-1.5">
                  <span className="text-sm font-medium">{step.title}</span>
                  {step.track !== 'core' ? <Tag variant="outline">{TRACK_LABEL[step.track]}</Tag> : null}
                </span>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">{step.text}</p>
                {step.note ? <p className="readout mt-auto text-[var(--text-faint)]">{step.note}</p> : null}
              </Panel>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="youtube-plan" className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="youtube-plan">YouTube series plan</h2>
          <p className="course-measure text-sm text-[var(--text-muted)]">{youtubeIntro}</p>
        </div>
        <ol className="syl-htl">
          {youtube.map((s, idx) => (
            <li key={s.season} className="flex min-w-0 gap-3 md:flex-col">
              <span className="syl-hdot" aria-hidden="true">
                {seasonBadge(s.season, idx)}
              </span>
              <Panel className="flex flex-1 min-w-0 flex-col gap-1 break-words p-3.5">
                <span className="eyebrow">{s.season}</span>
                <span className="text-sm font-medium">{s.title}</span>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">{s.text}</p>
              </Panel>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
