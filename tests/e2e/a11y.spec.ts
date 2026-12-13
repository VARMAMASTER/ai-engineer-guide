import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { seedDayOne, waitForToday, type ThemeChoice } from './helpers'

const PAGES = [
  { name: 'Today', url: '/today' },
  { name: 'DSA pattern', url: '/dsa/arrays-hashing' },
  { name: 'Reading', url: '/reading' },
  // The densest page in the app by a distance: nine sections of prose, wide
  // tables, code, a Mermaid diagram and typeset maths, all from one Markdown
  // document. Everything axe checks — heading order, table headers, contrast,
  // the accessible name on a completion row — is generated here rather than
  // hand-written, so a regression would hit 29 pages at once.
  { name: 'Course part', url: '/courses/neural-networks-end-to-end/part-vi' },
]

const THEMES: ThemeChoice[] = ['dark', 'light']

function summarise(violations: { id: string; impact?: string | null; nodes: unknown[] }[]): string {
  return violations
    .map((v) => `${v.impact ?? 'unknown'} · ${v.id} (${v.nodes.length} node(s))`)
    .join('\n')
}

for (const theme of THEMES) {
  for (const { name, url } of PAGES) {
    test(`axe finds no critical violations on ${name} in ${theme}`, async ({ page }, testInfo) => {
      await seedDayOne(page, { theme })
      await page.goto(url)
      await expect(page.locator('h1')).toBeVisible()

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()

      // Anything short of critical is still reported into the run artifacts, so
      // a regression is visible even when it does not fail the build.
      const noteworthy = results.violations.filter((v) => v.impact !== 'minor')
      if (noteworthy.length > 0) {
        await testInfo.attach(`axe-${name}-${theme}.txt`, {
          body: JSON.stringify(results.violations, null, 2),
          contentType: 'application/json',
        })
      }

      const critical = results.violations.filter((v) => v.impact === 'critical')
      expect(critical, `critical violations on ${name} (${theme}):\n${summarise(critical)}`).toEqual(
        [],
      )

      const serious = results.violations.filter((v) => v.impact === 'serious')
      expect(serious, `serious violations on ${name} (${theme}):\n${summarise(serious)}`).toEqual([])
    })
  }
}

/**
 * The More sheet used to be checked here — it was the app's one modal surface.
 * It is gone: the two-level nav gives every section a home, so nothing
 * overflows into a drawer any more. What replaced it as the thing most likely
 * to go wrong is the section strip, a fourteen-item horizontal navigation with
 * a roving tabindex, so that is what gets its own axe pass.
 */
test('axe is clean on the section strip, the busiest piece of nav', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'the strip only exists below 768px')
  await seedDayOne(page)
  await page.goto('/dsa')
  await expect(page.getByTestId('section-tabs')).toBeVisible()

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  expect(blocking, summarise(blocking)).toEqual([])
})

test('the section strip is one arrow-key strip, not fourteen tab stops', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'the strip only exists below 768px')
  await seedDayOne(page)
  await page.goto('/dsa')

  const strip = page.getByTestId('section-tabs')
  await expect(strip).toBeVisible()

  // Roving tabindex: exactly one link is in the page's tab order.
  const tabindexes = await strip.locator('a').evaluateAll((els) =>
    els.map((el) => el.getAttribute('tabindex')),
  )
  expect(tabindexes.filter((t) => t !== '-1')).toHaveLength(1)

  // Arrows move focus along the strip; they do NOT navigate, because these are
  // links and a route change on every arrow press would be unusable.
  //
  // The next stop is derived from where DSA actually sits, not a bare index.
  // This asserted `.nth(2)` literally, which was correct only while DSA was
  // the strip's second link — true until Courses was inserted right after
  // Roadmap and pushed DSA one place over. That is the same hardcoded-position
  // drift this suite has already hit twice for section counts; deriving it is
  // the fix that stops it recurring a third time under a new name.
  const links = strip.locator('a')
  const activeIndex = await links.evaluateAll((els) =>
    els.findIndex((el) => el.getAttribute('aria-current') === 'page'),
  )
  await strip.locator('a[aria-current="page"]').focus()
  const url = page.url()
  await page.keyboard.press('ArrowRight')
  await expect(links.nth(activeIndex + 1)).toBeFocused()
  expect(page.url()).toBe(url)

  await page.keyboard.press('Home')
  await expect(strip.locator('a').first()).toBeFocused()
  await page.keyboard.press('End')
  await expect(strip.locator('a').last()).toBeFocused()
  expect(page.url()).toBe(url)
})

/* -------------------------------------------------------------------------
 * Keyboard-only traversal
 *
 * "Reaches every control" is asserted as a set comparison, not a click count:
 * the page is asked which controls it believes it has, then Tab is pressed
 * until focus cycles, and the two sets must match. A control that is present
 * but unreachable — a `tabindex="-1"`, a div with a click handler, something
 * behind an overlay — shows up as a missing member rather than as a test that
 * quietly stops early.
 * ----------------------------------------------------------------------- */

// `tabindex="-1"` is excluded from every kind of control, not just generic
// ones: the tab strip uses a roving tabindex, so all but one of its links are
// reached with the arrow keys rather than Tab — by design, and tested on its
// own in the strip test above.
const FOCUSABLE =
  'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'

async function visibleControls(page: Page): Promise<string[]> {
  return page.evaluate((selector) => {
    const key = (el: Element) => {
      const e = el as HTMLElement
      const name =
        e.getAttribute('aria-label') ??
        e.getAttribute('href') ??
        (e.textContent ?? '').trim().slice(0, 40) ??
        ''
      return `${e.tagName.toLowerCase()}:${name}`
    }
    return Array.from(document.querySelectorAll(selector))
      .filter((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) return false
        const style = window.getComputedStyle(el)
        return style.visibility !== 'hidden' && style.display !== 'none'
      })
      .map(key)
  }, FOCUSABLE)
}

async function tabThrough(page: Page, steps: number): Promise<string[]> {
  const reached: string[] = []
  await page.evaluate(() => document.body.focus())
  for (let i = 0; i < steps; i += 1) {
    await page.keyboard.press('Tab')
    const id = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null
      if (!e || e === document.body) return null
      const name =
        e.getAttribute('aria-label') ??
        e.getAttribute('href') ??
        (e.textContent ?? '').trim().slice(0, 40) ??
        ''
      return `${e.tagName.toLowerCase()}:${name}`
    })
    if (id) reached.push(id)
  }
  return reached
}

for (const { name, url } of [
  { name: 'Today', url: '/today' },
  { name: 'Settings', url: '/settings' },
]) {
  test(`keyboard-only traversal reaches every control on ${name}`, async ({ page }) => {
    await seedDayOne(page)
    await page.goto(url)
    if (url === '/today') await waitForToday(page)
    await expect(page.locator('h1')).toBeVisible()

    const expected = await visibleControls(page)
    expect(expected.length, `${name} should have controls to traverse`).toBeGreaterThan(3)

    // Generous headroom: browser chrome and the address bar each consume a stop.
    const reached = new Set(await tabThrough(page, expected.length + 6))

    const missed = expected.filter((c) => !reached.has(c))
    expect(missed, `${name}: unreachable by keyboard — ${missed.join(' | ')}`).toEqual([])
  })
}

test('focus is always visible where it lands', async ({ page }) => {
  await seedDayOne(page)
  await page.goto('/settings')

  await page.keyboard.press('Tab')
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement
    const style = window.getComputedStyle(el)
    return { width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor }
  })
  expect(outline.style).not.toBe('none')
  expect(parseFloat(outline.width)).toBeGreaterThan(0)
})

test('every checkbox has its own accessible name', async ({ page }) => {
  await seedDayOne(page)
  await page.goto('/dsa/arrays-hashing')

  const names = await page
    .locator('input[type="checkbox"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''))

  expect(names.length).toBeGreaterThan(0)
  expect(names.filter((n) => n === '')).toEqual([])
  expect(new Set(names).size, 'checkbox names must be unique to be useful').toBe(names.length)
})
