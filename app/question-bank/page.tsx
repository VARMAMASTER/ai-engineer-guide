import type { Metadata } from 'next'
import Link from 'next/link'
import QuestionBank, { type Bank } from '@/components/syllabus/QuestionBank'
import { QUESTION_BANK_PATH, signInUrlFor } from '@/lib/auth/routes'
import { getCurrentUser } from '@/lib/auth/user'
import { createClient } from '@/lib/db/server'

export const metadata: Metadata = {
  title: 'Question bank | Syllabus | Unyfide',
  robots: { index: false, follow: false },
}

/**
 * The owner's resume question bank.
 *
 * Personal, and this repository is public, so none of it is in the code or the
 * build: it is one row in `resume_question_bank`, readable only by its owner
 * (RLS), fetched per request with the visitor's own session. Signed out, the
 * page renders and says so — a nav tab never bounces to a login form — and
 * there is nothing to show, because the database returns nothing.
 */
async function loadBank(): Promise<Bank | null> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('resume_question_bank').select('bank').maybeSingle()
    if (error || !data) return null
    return data.bank as Bank
  } catch {
    return null
  }
}

export default async function QuestionBankPage() {
  const user = await getCurrentUser().catch(() => null)
  const bank = user ? await loadBank() : null

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="eyebrow">Private to your account</p>
        <h1>Question bank</h1>
        {bank
          ? bank.intro.map((p) => (
              <p key={p} className="course-measure text-sm text-[var(--text-muted)]">
                {p}
              </p>
            ))
          : null}
      </div>

      {bank ? (
        <QuestionBank bank={bank} />
      ) : user ? (
        <div className="panel flex min-w-0 flex-col gap-2 p-5" data-testid="bank-empty">
          <h2>Nothing loaded for this account yet</h2>
          <p className="text-sm text-[var(--text-muted)]">
            The question bank is kept out of the public code on purpose. It is loaded straight into
            your account with <span className="readout">scripts/load-question-bank.py</span>.
          </p>
        </div>
      ) : (
        <div className="panel flex min-w-0 flex-col gap-3 p-5" data-testid="bank-signed-out">
          <h2>Sign in to see your questions</h2>
          <p className="text-sm text-[var(--text-muted)]">
            These are interview questions about one person&rsquo;s resume, so they are only shown to
            that account.
          </p>
          <Link href={signInUrlFor(QUESTION_BANK_PATH)} prefetch={false} className="btn btn-accent self-start">
            Sign in
          </Link>
        </div>
      )}
    </div>
  )
}
