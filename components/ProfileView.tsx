'use client'

import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { signOutAction } from '@/lib/auth/actions'
import { ACCOUNT_PATH } from '@/lib/auth/routes'
import { content } from '@/lib/content/index'
import { allTopics } from '@/lib/syllabus/data'
import { updateProfileAction } from '@/lib/profile/actions'
import {
  EMPTY_PROFILE_FORM_STATE,
  displayNameFor,
  initialsFor,
  type ProfileFields,
  type ProfileFormState,
} from '@/lib/profile/schema'
import { notifyProfileUpdated } from '@/lib/profile/useProfile'
import { dayNumber, streak, weekNumber, type Completed } from '@/lib/progress/selectors'
import { useProgress } from '@/lib/progress/store'
import { useHydrated } from '@/lib/progress/useHydrated'
import { todayIso } from '@/lib/date'
import Meter from './Meter'
import Button from './ui/Button'
import Field from './ui/Field'
import Input from './ui/Input'
import Panel from './ui/Panel'
import Tag from './ui/Tag'
import Textarea from './ui/Textarea'

export interface ProfileSummarySeed {
  startDate: string | null
  completed: Completed
  hours: Record<string, number>
}

export interface ProfileViewProps {
  email: string | null
  initialProfile: ProfileFields
  initialSummary: ProfileSummarySeed
}

function safeHref(url: string | null): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null
  } catch {
    return null
  }
}

const TOTAL_DAYS = 180
const TOTAL_WEEKS = 26
const SYLLABUS_TOPIC_COUNT = allTopics().length

export default function ProfileView({
  email,
  initialProfile,
  initialSummary,
}: ProfileViewProps) {
  const router = useRouter()
  const hydrated = useHydrated()
  const storeStartDate = useProgress((s) => s.startDate)
  const storeCompleted = useProgress((s) => s.completed)
  const storeHours = useProgress((s) => s.hours)
  const [today] = useState(todayIso)

  const [state, formAction, pending] = useActionState<ProfileFormState, FormData>(
    updateProfileAction,
    EMPTY_PROFILE_FORM_STATE,
  )

  const profile = state.profile ?? initialProfile

  useEffect(() => {
    if (!state.profile) return
    notifyProfileUpdated()
    router.refresh()
  }, [state.profile, router])

  // Merge server DB progress with local hydrated edits so numbers stay live.
  const startDate = hydrated ? storeStartDate ?? initialSummary.startDate : initialSummary.startDate
  const completed: Completed = hydrated
    ? { ...initialSummary.completed, ...storeCompleted }
    : initialSummary.completed
  const hours: Record<string, number> = hydrated
    ? { ...initialSummary.hours, ...storeHours }
    : initialSummary.hours

  const day = dayNumber(startDate, today)
  const week = weekNumber(startDate, today)
  const streakDays = streak(completed, today)
  const totalHours = Math.round(Object.values(hours).reduce((sum, h) => sum + h, 0) * 10) / 10
  const completedKeys = Object.keys(completed)

  const dsaDone = completedKeys.filter((id) => id.startsWith('dsa-')).length
  const sdDone = completedKeys.filter((id) => id.startsWith('sdp-') || id.startsWith('mlp-')).length
  const mlDone = completedKeys.filter((id) => id.startsWith('q-')).length
  const msDone = completedKeys.filter((id) => id.startsWith('ms-')).length
  const sylDone = completedKeys.filter((id) => id.startsWith('syl-')).length

  const name = displayNameFor(profile.displayName, email)
  const initials = initialsFor(profile.displayName, email)
  const links = [
    { label: 'GitHub', href: safeHref(profile.githubUrl) },
    { label: 'LinkedIn', href: safeHref(profile.linkedinUrl) },
    { label: 'Website', href: safeHref(profile.websiteUrl) },
  ].filter((item): item is { label: string; href: string } => item.href !== null)

  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-6">
      <Panel className="flex min-w-0 flex-col gap-4 p-5 md:p-6">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--accent-line)] bg-[var(--accent-soft)] font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--accent)]"
            >
              {initials}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="eyebrow">Profile</p>
              <h1 className="truncate">{name}</h1>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                {profile.targetRole ? <Tag variant="accent">{profile.targetRole}</Tag> : null}
                {email ? <span className="readout truncate text-[var(--text-muted)]">{email}</span> : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href={ACCOUNT_PATH} prefetch={false} className="btn btn-quiet">
              Account &amp; export
            </Link>
            <form action={signOutAction}>
              <Button type="submit" variant="quiet" data-testid="profile-sign-out">
                Log out
              </Button>
            </form>
          </div>
        </div>

        {profile.bio ? (
          <p className="course-measure text-sm text-[var(--text-muted)]">{profile.bio}</p>
        ) : null}

        <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm">
          <span className="readout text-[var(--text-faint)]">
            {startDate ? `STARTED ${startDate}` : 'NO START DATE SET'}
          </span>
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-2 font-medium text-[var(--accent)] underline underline-offset-4 hover:bg-[var(--accent-soft)]"
            >
              {link.label}
            </a>
          ))}
        </div>
      </Panel>

      <Panel className="flex min-w-0 flex-col gap-4 p-5 md:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="eyebrow">180-day study summary</h2>
          <Link href="/today" className="text-xs font-medium text-[var(--accent)] underline underline-offset-4">
            Open Today dashboard
          </Link>
        </div>

        <dl className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-4">
          <div className="surface-solid rounded-[var(--radius-sm)] p-3">
            <dt className="eyebrow">Program day</dt>
            <dd className="readout mt-1 text-lg font-medium text-[var(--text)]">
              {day !== null ? `${day} / ${TOTAL_DAYS}` : '—'}
            </dd>
          </div>
          <div className="surface-solid rounded-[var(--radius-sm)] p-3">
            <dt className="eyebrow">Week</dt>
            <dd className="readout mt-1 text-lg font-medium text-[var(--text)]">
              {week !== null ? `${week} / ${TOTAL_WEEKS}` : '—'}
            </dd>
          </div>
          <div className="surface-solid rounded-[var(--radius-sm)] p-3">
            <dt className="eyebrow">Streak</dt>
            <dd className="readout mt-1 text-lg font-medium text-[var(--accent)]">{streakDays}d</dd>
          </div>
          <div className="surface-solid rounded-[var(--radius-sm)] p-3">
            <dt className="eyebrow">Logged / done</dt>
            <dd className="readout mt-1 text-lg font-medium text-[var(--text)]">
              {totalHours}h · {completedKeys.length}
            </dd>
          </div>
        </dl>

        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
          <Meter label="DSA problems" done={dsaDone} target={content.dsaProblems.length} />
          <Meter label="System design patterns" done={sdDone} target={content.sdPatterns.length} />
          <Meter label="AI / ML questions" done={mlDone} target={content.topicQuestions.length} />
          <Meter label="Project milestones" done={msDone} target={content.milestones.length} />
          <Meter label="Syllabus topics" done={sylDone} target={SYLLABUS_TOPIC_COUNT} />
        </div>
      </Panel>

      <Panel className="flex min-w-0 flex-col gap-4 p-5 md:p-6">
        <div>
          <h2>Edit profile</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Saved to your account and reflected in the top bar and Today dashboard.
          </p>
        </div>

        <form action={formAction} className="flex min-w-0 flex-col gap-4">
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Display name" error={state.fieldErrors.displayName}>
              <Input
                type="text"
                name="displayName"
                defaultValue={profile.displayName ?? ''}
                maxLength={80}
                placeholder="Sai Kiran Varma"
              />
            </Field>
            <Field label="Target role" error={state.fieldErrors.targetRole}>
              <Input
                type="text"
                name="targetRole"
                defaultValue={profile.targetRole ?? ''}
                maxLength={80}
                placeholder="AI Engineer / Forward Deployed Engineer"
              />
            </Field>
          </div>

          <Field label="Bio" hint="Up to 400 characters." error={state.fieldErrors.bio}>
            <Textarea
              name="bio"
              rows={3}
              defaultValue={profile.bio ?? ''}
              maxLength={400}
              placeholder="What you are building and targeting."
            />
          </Field>

          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
            <Field label="GitHub URL" error={state.fieldErrors.githubUrl}>
              <Input
                type="url"
                name="githubUrl"
                defaultValue={profile.githubUrl ?? ''}
                placeholder="https://github.com/..."
              />
            </Field>
            <Field label="LinkedIn URL" error={state.fieldErrors.linkedinUrl}>
              <Input
                type="url"
                name="linkedinUrl"
                defaultValue={profile.linkedinUrl ?? ''}
                placeholder="https://linkedin.com/in/..."
              />
            </Field>
            <Field label="Website URL" error={state.fieldErrors.websiteUrl}>
              <Input
                type="url"
                name="websiteUrl"
                defaultValue={profile.websiteUrl ?? ''}
                placeholder="https://..."
              />
            </Field>
          </div>

          {state.error ? (
            <p role="alert" className="field-error" data-testid="profile-error">
              {state.error}
            </p>
          ) : null}

          {state.notice ? (
            <p role="status" className="text-sm text-[var(--positive)]" data-testid="profile-notice">
              {state.notice}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="accent" loading={pending} data-testid="profile-save">
              Save profile
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  )
}
