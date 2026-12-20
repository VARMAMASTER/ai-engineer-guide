import type { Metadata } from 'next'
import DashboardOverview from '@/components/DashboardOverview'
import MorningRoutine from '@/components/MorningRoutine'

export const metadata: Metadata = {
  title: 'Dashboard | Unyfide',
}

export default function DashboardPage() {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <h1>Dashboard</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Your daily command center: morning AI news, POTD, famous DSA algorithm, and study
          streaks synced to Hobbies.
        </p>
      </div>

      <DashboardOverview />
      <MorningRoutine />
    </div>
  )
}
