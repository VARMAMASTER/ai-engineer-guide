import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { useProgress } from '@/lib/progress/store'
import { emptyBlob } from '@/lib/progress/types'

let mockUserState: { user: { id: string; email: string | null } | null; ready: boolean } = {
  user: null,
  ready: true,
}
let mockProfileState: { profile: { displayName: string | null; targetRole: string | null } | null; ready: boolean } = {
  profile: null,
  ready: true,
}

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))

vi.mock('@/lib/auth/useUser', () => ({
  useUser: () => mockUserState,
}))

vi.mock('@/lib/profile/useProfile', () => ({
  useProfile: () => mockProfileState,
  notifyProfileUpdated: vi.fn(),
}))

vi.mock('@/lib/db/env', () => ({
  DB_CONFIGURED: true,
  SUPABASE_URL: 'https://example.supabase.co',
  PUBLISHABLE_KEY: 'sb_publishable_test',
}))

vi.mock('@/lib/auth/actions', () => ({
  signOutAction: vi.fn(),
}))

vi.mock('@/lib/profile/actions', () => ({
  updateProfileAction: vi.fn(async () => ({
    error: null,
    notice: 'Profile saved.',
    fieldErrors: {},
  })),
}))

import ProfileView from '@/components/ProfileView'
import TodayAccountBar from '@/components/TodayAccountBar'
import AccountSection from '@/components/AccountSection'

beforeEach(() => {
  window.localStorage.clear()
  useProgress.setState(emptyBlob())
  mockUserState = { user: null, ready: true }
  mockProfileState = { profile: null, ready: true }
})

afterEach(cleanup)

describe('ProfileView', () => {
  it('shows identity details, study summary, editable form, and Log out button', () => {
    render(
      <ProfileView
        email="sai@example.com"
        initialProfile={{
          displayName: 'Sai Kiran Varma',
          targetRole: 'Forward Deployed AI Engineer',
          bio: 'Building production multi-agent systems.',
          githubUrl: 'https://github.com/VARMAMASTER',
          linkedinUrl: null,
          websiteUrl: null,
        }}
        initialSummary={{
          startDate: '2026-12-07',
          completed: { 'dsa-217-contains-duplicate': '2026-12-12', 'syl-1.1.1': '2026-12-12' },
          hours: { '2026-12-12': 2.5 },
        }}
      />,
    )

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sai Kiran Varma')
    expect(screen.getByText('Forward Deployed AI Engineer')).toBeTruthy()
    expect(screen.getByText('sai@example.com')).toBeTruthy()
    expect(screen.getByText('SV')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'GitHub' }).getAttribute('href')).toBe('https://github.com/VARMAMASTER')
    expect(screen.getByRole('button', { name: 'Log out' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /account & export/i }).getAttribute('href')).toBe('/account')
    expect(screen.getByLabelText(/display name/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /save profile/i })).toBeTruthy()
  })
})

describe('TodayAccountBar', () => {
  it('renders nothing when signed out', () => {
    const { container } = render(<TodayAccountBar />)
    expect(container.firstChild).toBeNull()
  })

  it('shows user name, Profile link, and Log out button when signed in', () => {
    mockUserState = { user: { id: 'u1', email: 'sai@example.com' }, ready: true }
    mockProfileState = {
      profile: { displayName: 'Sai Kiran Varma', targetRole: 'AI Engineer' },
      ready: true,
    }
    render(<TodayAccountBar />)
    expect(screen.getByText('Sai Kiran Varma')).toBeTruthy()
    expect(screen.getByText('AI Engineer')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Profile' }).getAttribute('href')).toBe('/profile')
    expect(screen.getByTestId('today-sign-out')).toBeTruthy()
  })
})

describe('AccountSection', () => {
  it('shows display name, Profile link, Manage account link, and Log out button when signed in', () => {
    mockUserState = { user: { id: 'u1', email: 'sai@example.com' }, ready: true }
    mockProfileState = { profile: { displayName: 'Sai Kiran', targetRole: null }, ready: true }
    render(<AccountSection />)
    expect(screen.getByText('Sai Kiran')).toBeTruthy()
    expect(screen.getByTestId('profile-link').getAttribute('href')).toBe('/profile')
    expect(screen.getByTestId('account-link').getAttribute('href')).toBe('/account')
    expect(screen.getByTestId('settings-sign-out')).toBeTruthy()
  })
})
