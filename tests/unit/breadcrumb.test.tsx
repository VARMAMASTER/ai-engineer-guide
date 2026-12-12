import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'

let path = '/'
vi.mock('next/navigation', () => ({
  usePathname: () => path,
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}))

import Breadcrumb from '@/components/Breadcrumb'

afterEach(() => {
  cleanup()
})

/*
 * Behaviour, not markup: what renders on a deep page, what stays silent on a
 * root the section strip / rail already show, and that every crumb is a real
 * ancestor link rather than a stand-in for the page's own heading.
 */

describe('Breadcrumb', () => {
  it('renders the tab a deep page sits under — the workspace is not a crumb', () => {
    path = '/dsa/arrays-hashing'
    render(<Breadcrumb />)

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(['DSA'])
    expect(links[0].getAttribute('href')).toBe('/dsa')
  })

  it('renders nothing on a section root — the strip already shows it', () => {
    path = '/dsa'
    render(<Breadcrumb />)
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull()
  })

  it('renders nothing on an app root', () => {
    path = '/today'
    render(<Breadcrumb />)
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull()
  })

  it('gives Settings, Account, Profile and the kit a history Back, since they have no parent tab', () => {
    for (const p of ['/settings', '/account', '/profile', '/kit']) {
      path = p
      render(<Breadcrumb />)
      const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
      expect(within(nav).getByRole('button', { name: 'Back' })).toBeTruthy()
      cleanup()
    }
  })

  it('renders nothing for a route the nav model does not own and that is not standalone', () => {
    path = '/no-such-page'
    render(<Breadcrumb />)
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull()
  })

  it('backs a syllabus topic up to its chapter, and lists the whole trail', () => {
    path = '/syllabus/7/7-1-1'
    render(<Breadcrumb />)
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    const back = within(nav).getByTestId('back-link')
    expect(back.getAttribute('href')).toBe('/syllabus/7')
    expect(back.textContent).toBe('Chapter 7')
    const trail = within(nav).getAllByRole('link').slice(1)
    expect(trail.map((l) => [l.textContent, l.getAttribute('href')])).toEqual([
      ['Timeline', '/syllabus'],
      ['Chapter 7', '/syllabus/7'],
    ])
  })

  it('backs module notes up to the chapter, skipping the non-page /notes level', () => {
    path = '/syllabus/7/notes/7-1'
    render(<Breadcrumb />)
    expect(screen.getByTestId('back-link').getAttribute('href')).toBe('/syllabus/7')
  })

  it('backs a course part up to the course contents', () => {
    path = '/courses/neural-networks-end-to-end/part-vi'
    render(<Breadcrumb />)
    const back = screen.getByTestId('back-link')
    expect(back.getAttribute('href')).toBe('/courses/neural-networks-end-to-end')
    expect(back.textContent).toBe('Course contents')
  })

  it('renders the tab for a sub-page of it', () => {
    path = '/revise/sheets'
    render(<Breadcrumb />)
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(nav).getAllByRole('link').map((l) => l.textContent)).toEqual(['Revise'])
  })

  it('never labels a crumb as the current page — every crumb is an ancestor, none is the leaf', () => {
    path = '/dsa/arrays-hashing'
    render(<Breadcrumb />)
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    for (const link of within(nav).getAllByRole('link')) {
      expect(link.getAttribute('aria-current')).toBeNull()
    }
  })

  it('gives every crumb a 44px tap target', () => {
    path = '/dsa/arrays-hashing'
    render(<Breadcrumb />)
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    for (const link of within(nav).getAllByRole('link')) {
      expect(link.className).toContain('min-h-11')
    }
  })
})
