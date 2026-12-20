import type { Metadata } from 'next'
import FeedBoard from '@/components/FeedBoard'

export const metadata: Metadata = {
  title: 'AI Feed | Unyfide',
}

/**
 * The heading and standing copy are server-rendered and static — the feed
 * itself loads on the client with stale-while-revalidate caching so repeat
 * visits paint instantaneously.
 */
export default function FeedPage() {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <h1>AI Feed</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Hot AI discussions, primary lab releases (OpenAI, DeepMind, Hugging Face), breaking AI
          news, arXiv papers, and Indian tech policy — ranked latest or hottest.
        </p>
      </div>

      <FeedBoard />
    </div>
  )
}
