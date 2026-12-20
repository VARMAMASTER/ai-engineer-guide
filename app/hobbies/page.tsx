import { Suspense } from 'react'
import HobbiesWorks from '@/components/hobbies/HobbiesWorks'

export const metadata = { title: 'Hobbies · Works | Unyfide' }

export default function HobbiesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1>Works</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Add your hobbies or daily habits. Click any work to open its tick &amp; cross calendar.
            </p>
          </header>
          <div className="panel p-6 text-sm text-[var(--text-muted)]">Loading works…</div>
        </div>
      }
    >
      <HobbiesWorks />
    </Suspense>
  )
}
