import { describe, it, expect } from 'vitest'
import {
  ALL_TABS,
  NAV_DESTINATIONS,
  SETTINGS_ITEM,
  WORKSPACES,
  isActive,
  isWorkspaceActive,
  landingFor,
  tabFor,
  trailFor,
  workspaceFor,
} from '@/lib/nav'
import { NAV_ICON_NAMES } from '@/components/NavIcon'

describe('workspaces', () => {
  it('is Plan, Interview Prep, AI Engineering, Syllabus and Hobbies, in switcher order', () => {
    expect(WORKSPACES.map((w) => w.id)).toEqual(['plan', 'prep', 'ai', 'syllabus', 'hobbies'])
  })

  it('keeps every tab-bar label under 10 characters', () => {
    for (const w of WORKSPACES) expect(w.short.length, w.id).toBeLessThanOrEqual(10)
  })

  it('gives every workspace at least one tab, and lands it on its first', () => {
    for (const w of WORKSPACES) {
      expect(w.tabs.length, w.id).toBeGreaterThan(0)
      expect(landingFor(w)).toBe(w.tabs[0].href)
      expect(isWorkspaceActive(landingFor(w), w)).toBe(true)
    }
  })

  it('has no href of its own, so the palette never lists a workspace as a page', () => {
    for (const w of WORKSPACES) expect('href' in w, w.id).toBe(false)
  })
})

describe('tabs', () => {
  it('places every study page in exactly one workspace', () => {
    expect(ALL_TABS.map((t) => t.href).sort()).toEqual(
      [
        '/today', '/roadmap', '/courses', '/dsa', '/system-design', '/lld', '/ai-ml',
        '/projects', '/reading', '/feed', '/cs-fundamentals', '/hardware',
        '/behavioural', '/companies', '/mock', '/revise',
        '/syllabus', '/capstones', '/job-market', '/question-bank',
        '/hobbies', '/hobbies-analytics',
      ].sort(),
    )
    expect(new Set(ALL_TABS.map((t) => t.href)).size).toBe(ALL_TABS.length)
  })

  it('keeps every short label under 10 characters', () => {
    for (const t of [...ALL_TABS, SETTINGS_ITEM]) expect(t.short.length, t.href).toBeLessThanOrEqual(10)
  })

  it('never lets one tab prefix-match another in the same workspace', () => {
    // isActive is a prefix match, so a tab nested under a sibling tab would
    // light both. The syllabus keeps its other tabs at the top level for this.
    for (const w of WORKSPACES) {
      for (const a of w.tabs) {
        for (const b of w.tabs) {
          if (a !== b) expect(b.href.startsWith(`${a.href}/`), `${b.href} under ${a.href}`).toBe(false)
        }
      }
    }
  })

  it('keeps Settings out of every workspace', () => {
    expect(ALL_TABS.map((t) => t.href)).not.toContain(SETTINGS_ITEM.href)
  })
})

describe('nav destinations', () => {
  it('gives every destination a unique href', () => {
    expect(new Set(NAV_DESTINATIONS).size).toBe(NAV_DESTINATIONS.length)
  })

  it('covers every tab and Settings', () => {
    for (const t of ALL_TABS) expect(NAV_DESTINATIONS).toContain(t.href)
    expect(NAV_DESTINATIONS).toContain(SETTINGS_ITEM.href)
  })

  it('reaches none of the removed apps', () => {
    for (const gone of ['/diet', '/train', '/ops', '/food']) {
      expect(NAV_DESTINATIONS).not.toContain(gone)
    }
  })
})

describe('nav icons', () => {
  it('draws a glyph for every workspace and every tab', () => {
    for (const w of WORKSPACES) expect(NAV_ICON_NAMES, `${w.id} has no icon`).toContain(w.id)
    for (const t of [...ALL_TABS, SETTINGS_ITEM]) {
      expect(NAV_ICON_NAMES, `${t.href} has no icon`).toContain(t.href)
    }
  })

  it('carries no glyph nothing in the nav asks for', () => {
    const used = new Set([
      ...WORKSPACES.map((w) => w.id),
      ...ALL_TABS.map((t) => t.href),
      SETTINGS_ITEM.href,
      // Top-bar chrome shown only when signed in, like Settings.
      '/account',
    ])
    expect(NAV_ICON_NAMES.filter((name) => !used.has(name))).toEqual([])
  })
})

describe('isActive', () => {
  it('matches a tab and its children, and nothing else', () => {
    expect(isActive('/dsa', '/dsa')).toBe(true)
    expect(isActive('/dsa/arrays-hashing', '/dsa')).toBe(true)
    expect(isActive('/dsa-extra', '/dsa')).toBe(false)
    expect(isActive('/revise/sheets', '/revise')).toBe(true)
    expect(isActive('/today', '/dsa')).toBe(false)
  })
})

describe('workspaceFor', () => {
  it('places pages and their children in their workspace', () => {
    expect(workspaceFor('/today')?.id).toBe('plan')
    expect(workspaceFor('/roadmap')?.id).toBe('plan')
    expect(workspaceFor('/dsa/arrays-hashing')?.id).toBe('prep')
    expect(workspaceFor('/revise/sheets')?.id).toBe('prep')
    expect(workspaceFor('/courses/neural-networks-end-to-end')?.id).toBe('ai')
  })

  it('claims no workspace for a route outside them all', () => {
    for (const p of ['/settings', '/kit', '/offline', '/']) expect(workspaceFor(p), p).toBeUndefined()
  })

  it('names the tab a child route belongs to', () => {
    const prep = WORKSPACES.find((w) => w.id === 'prep')!
    expect(tabFor('/dsa/arrays-hashing', prep)?.href).toBe('/dsa')
    expect(tabFor('/revise/sheets', prep)?.href).toBe('/revise')
    expect(tabFor('/today', prep)).toBeUndefined()
  })
})

describe('trailFor', () => {
  it('gives a deep page the tab above it', () => {
    expect(trailFor('/dsa/arrays-hashing')).toEqual([{ href: '/dsa', label: 'DSA' }])
    expect(trailFor('/companies/google')).toEqual([{ href: '/companies', label: 'Companies' }])
  })

  it('gives a tab root nothing — the nav already marks it', () => {
    for (const p of ['/today', '/roadmap', '/dsa']) expect(trailFor(p), p).toEqual([])
  })

  it('gives unknown paths and Settings nothing', () => {
    expect(trailFor('/no-such-route')).toEqual([])
    expect(trailFor('/settings')).toEqual([])
  })

  it('never puts the current page in its own trail', () => {
    for (const route of ['/dsa/arrays-hashing', '/revise/sheets', '/companies/google']) {
      expect(trailFor(route).map((c) => c.href)).not.toContain(route)
    }
  })
})
