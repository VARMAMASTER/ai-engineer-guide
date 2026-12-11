import Panel from '@/components/ui/Panel'
import Tag from '@/components/ui/Tag'
import { SYLLABUS, TRACK_LABEL } from '@/lib/syllabus/data'

export const metadata = {
  title: 'Capstones & interview loop | Syllabus | Unyfide',
  description: 'The portfolio projects that close the syllabus, and the interview rounds each chapter prepares you for.',
}

export default function CapstonesPage() {
  const { capstones, capstonesIntro, loop, loopIntro, youtube, youtubeIntro } = SYLLABUS

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex min-w-0 flex-col gap-1">
        <h1>Capstones & interview loop</h1>
        <p className="course-measure text-sm text-[var(--text-muted)]">{capstonesIntro}</p>
      </div>

      <section aria-labelledby="capstone-projects" className="flex min-w-0 flex-col gap-3">
        <h2 id="capstone-projects">Capstone projects</h2>
        <ul className="grid min-w-0 gap-3 md:grid-cols-2">
          {capstones.map((c) => (
            <li key={c.n} className="min-w-0">
              <Panel className="flex h-full min-w-0 flex-col gap-2.5 p-4">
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
        <ol className="flex min-w-0 flex-col gap-2">
          {loop.map((step) => (
            <li key={step.n} className="panel flex min-w-0 gap-3 p-4">
              <span className="readout w-6 shrink-0 text-[var(--accent)]">{step.n}</span>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="flex min-w-0 flex-wrap items-baseline gap-2">
                  <span className="font-medium">{step.title}</span>
                  {step.track !== 'core' ? <Tag variant="outline">{TRACK_LABEL[step.track]}</Tag> : null}
                </span>
                <p className="text-sm text-[var(--text-muted)]">{step.text}</p>
                {step.note ? <p className="readout text-[var(--text-faint)]">{step.note}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="youtube-plan" className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="youtube-plan">YouTube series plan</h2>
          <p className="course-measure text-sm text-[var(--text-muted)]">{youtubeIntro}</p>
        </div>
        <ol className="grid min-w-0 gap-3 md:grid-cols-2">
          {youtube.map((s) => (
            <li key={s.season} className="panel flex min-w-0 flex-col gap-1 p-4">
              <span className="eyebrow">{s.season}</span>
              <span className="font-medium">{s.title}</span>
              <p className="text-sm text-[var(--text-muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
