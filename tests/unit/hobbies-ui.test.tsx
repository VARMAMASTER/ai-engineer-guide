import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { todayIso } from '@/lib/date'
import { useHobbies } from '@/lib/hobbies/store'
import HobbiesAnalytics from '@/components/hobbies/HobbiesAnalytics'
import HobbiesWorks from '@/components/hobbies/HobbiesWorks'

let currentWorkParam: string | null = null
const replaceMock = vi.fn((url: string) => {
  const idx = url.indexOf('?work=')
  currentWorkParam = idx >= 0 ? decodeURIComponent(url.slice(idx + 6)) : null
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock, push: replaceMock }),
  useSearchParams: () => ({
    get: (key: string) => (key === 'work' ? currentWorkParam : null),
  }),
}))

describe('Hobbies workspace UI', () => {
  beforeEach(() => {
    currentWorkParam = null
    replaceMock.mockClear()
    useHobbies.getState().reset()
  })

  it('adds a work, opens its inner calendar, and cycles tick / cross on a day cell', async () => {
    const { rerender } = render(<HobbiesWorks />)

    expect(await screen.findByText('No hobby works added yet')).toBeTruthy()
    fireEvent.click(screen.getByTestId('toggle-add-work'))
    fireEvent.change(screen.getByTestId('add-work-title'), { target: { value: 'Guitar practice' } })
    fireEvent.change(screen.getByTestId('add-work-category'), { target: { value: 'Music' } })
    fireEvent.click(screen.getByTestId('add-work-submit'))

    expect(screen.getByText('Guitar practice')).toBeTruthy()
    const created = useHobbies.getState().items[0]
    expect(created.title).toBe('Guitar practice')

    // Click the work card to open the inner calendar view
    fireEvent.click(screen.getByText('Guitar practice'))
    expect(replaceMock).toHaveBeenCalledWith(`/hobbies?work=${encodeURIComponent(created.id)}`)

    rerender(<HobbiesWorks />)
    expect(screen.getByTestId('hobby-calendar-view')).toBeTruthy()

    const today = todayIso()
    const dayBtn = screen.getByTestId(`calendar-day-${today}`)
    expect(dayBtn.getAttribute('data-status')).toBe('empty')

    // Cycle: empty -> tick -> cross -> empty
    fireEvent.click(dayBtn)
    expect(dayBtn.getAttribute('data-status')).toBe('tick')

    fireEvent.click(dayBtn)
    expect(dayBtn.getAttribute('data-status')).toBe('cross')

    fireEvent.click(dayBtn)
    expect(dayBtn.getAttribute('data-status')).toBe('empty')
  })

  it('renders analytics overview with tick/cross counts and per-work breakdown', async () => {
    const today = todayIso()
    const guitar = useHobbies.getState().addWork('Guitar', 'Music')!
    useHobbies.getState().setEntry(guitar.id, today, 'tick')

    render(<HobbiesAnalytics />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Analytics' })).toBeTruthy()
    expect(screen.getAllByText('100%').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Guitar')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Daily ticks and crosses' })).toBeTruthy()
    expect(screen.getByRole('region', { name: '12-week consistency heatmap' })).toBeTruthy()
  })
})
