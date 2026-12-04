import { type Locator, type Page, expect, test } from '@playwright/test'
import { seedDayOne } from './helpers'
import { SETTINGS_ITEM, WORKSPACES } from '../../lib/nav'

/**
 * The nav is workspaces, each holding its own tabs. The switcher (desktop
 * rail's left column, phone's bottom bar) never changes shape; only the tab
 * list beside / above it follows the workspace you are in.
 *
 * Every count is derived from the nav model, never written out.
 */
const PLAN = WORKSPACES.find((w) => w.id === 'plan')!
const PREP = WORKSPACES.find((w) => w.id === 'prep')!

const isMobile = (name: string) => name === 'mobile'

/**
 * The workspace links. On a phone they are the bottom bar, always on screen;
 * on a desktop they live in the rail's dropdown, which is opened first.
 */
async function switcherLinks(page: Page, mobile: boolean): Promise<Locator> {
  if (mobile) return page.getByTestId('bottom-nav')
  const menu = page.getByTestId('workspace-menu')
  if ((await menu.count()) === 0) await page.getByTestId('workspace-menu-button').click()
  await expect(menu).toBeVisible()
  return menu
}

test.describe('workspace navigation', () => {
  test.beforeEach(async ({ page }) => {
    await seedDayOne(page)
  })

  test('desktop shows the rail and hides the tab bar', async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo.project.name), 'desktop layout')
    await page.goto('/today')

    await expect(page.getByTestId('side-nav')).toBeVisible()
    await expect(page.getByTestId('bottom-nav')).toBeHidden()
    await expect(page.getByTestId('section-tabs-bar')).toBeHidden()
  })

  test('the switcher is identical on every page, at both widths', async ({ page }, testInfo) => {
    for (const route of ['/today', '/dsa', '/courses', '/settings']) {
      await page.goto(route)
      const switcher = await switcherLinks(page, isMobile(testInfo.project.name))
      const ids = await switcher
        .locator('a[data-workspace]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('data-workspace')))
      expect(ids, route).toEqual(WORKSPACES.map((w) => w.id))
    }
  })

  test('the desktop rail lists exactly the current workspace tabs', async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo.project.name), 'desktop layout')

    for (const w of WORKSPACES) {
      await page.goto(w.tabs[0].href)
      await expect(page.getByTestId('workspace-name')).toHaveText(w.label)
      const tabs = page.getByTestId('side-nav-tabs')
      await expect(tabs.locator('a')).toHaveCount(w.tabs.length)
      for (const { href, label } of w.tabs) {
        await expect(tabs.getByRole('link', { name: label })).toHaveAttribute('href', href)
      }
      const menu = await switcherLinks(page, false)
      await expect(menu.locator(`a[data-workspace="${w.id}"]`)).toHaveAttribute('data-active', 'true')
    }
  })

  test('the phone strip lists exactly the current workspace tabs', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), 'the strip is the phone tab list')

    for (const w of WORKSPACES) {
      await page.goto(w.tabs[0].href)
      const strip = page.getByTestId('section-tabs')
      await expect(strip).toBeVisible()
      await expect(strip).toHaveAttribute('aria-label', `${w.label} tabs`)
      await expect(strip.locator('a')).toHaveCount(w.tabs.length)
    }
  })

  test('every tab in the prep strip is reachable and marks itself', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), 'phone strip')

    await page.goto(PREP.tabs[0].href)
    const strip = page.getByTestId('section-tabs')
    for (const { href, label } of PREP.tabs) {
      await strip.getByRole('link', { name: label }).click()
      await page.waitForURL(`**${href}`)
      await expect(strip.locator(`a[href="${href}"]`)).toHaveAttribute('aria-current', 'page')
      await expect(strip.locator('a[aria-current="page"]')).toHaveCount(1)
    }
  })

  test('the tab strip scrolls sideways without the page moving', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), 'the strip only scrolls where it overflows')
    await page.goto('/dsa')

    const scroller = page.getByTestId('section-tabs').locator('div').first()
    const before = await scroller.evaluate((el) => ({
      overflowX: window.getComputedStyle(el).overflowX,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      documentScrollWidth: document.documentElement.scrollWidth,
      documentClientWidth: document.documentElement.clientWidth,
    }))

    expect(before.overflowX).toBe('auto')
    expect(before.scrollWidth).toBeGreaterThan(before.clientWidth)
    expect(before.documentScrollWidth).toBeLessThanOrEqual(before.documentClientWidth + 1)

    const scrolled = await scroller.evaluate((el) => {
      el.scrollLeft = el.scrollWidth
      return { left: el.scrollLeft, pageLeft: window.scrollX }
    })
    expect(scrolled.left).toBeGreaterThan(0)
    expect(scrolled.pageLeft).toBe(0)
  })

  test('a child route keeps its tab current and its workspace active', async ({
    page,
  }, testInfo) => {
    const mobile = isMobile(testInfo.project.name)

    for (const [route, tab, workspace] of [
      ['/dsa/arrays-hashing', '/dsa', 'prep'],
      ['/projects/rag', '/projects', 'ai'],
      ['/revise/sheets', '/revise', 'prep'],
    ] as const) {
      await page.goto(route)
      const tabs = page.getByTestId(mobile ? 'section-tabs' : 'side-nav-tabs')
      await expect(tabs.locator(`a[href="${tab}"]`)).toHaveAttribute('aria-current', 'page')
      await expect(tabs.locator('a[aria-current="page"]')).toHaveCount(1)

      const switcher = await switcherLinks(page, mobile)
      await expect(switcher.locator(`a[data-workspace="${workspace}"]`)).toHaveAttribute(
        'data-active',
        'true',
      )
      await expect(switcher.locator('a[data-active="true"]')).toHaveCount(1)
    }
  })

  test('a workspace remembers the tab you left it on', async ({ page }, testInfo) => {
    const mobile = isMobile(testInfo.project.name)

    await page.goto('/system-design')
    await (await switcherLinks(page, mobile)).locator(`a[data-workspace="${PLAN.id}"]`).click()
    await page.waitForURL(`**${PLAN.tabs[0].href}`)

    await (await switcherLinks(page, mobile)).locator(`a[data-workspace="${PREP.id}"]`).click()
    await page.waitForURL('**/system-design')
  })

  test('the desktop dropdown opens only on a click and closes on Escape and on a pick', async ({
    page,
  }, testInfo) => {
    test.skip(isMobile(testInfo.project.name), 'desktop dropdown')
    await page.goto('/dsa')

    const button = page.getByTestId('workspace-menu-button')
    const menu = page.getByTestId('workspace-menu')
    await expect(menu).toHaveCount(0)
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await button.click()
    await expect(menu).toBeVisible()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(button).toBeFocused()

    await button.click()
    await page.locator('main').click({ position: { x: 5, y: 5 } })
    await expect(menu).toHaveCount(0)

    await button.click()
    await menu.locator('a[data-workspace="ai"]').click()
    await page.waitForURL('**/courses')
    await expect(menu).toHaveCount(0)
    await expect(page.getByTestId('workspace-name')).toHaveText('AI Engineering')
  })

  test('Settings hangs off the top bar and belongs to no workspace', async ({ page }) => {
    await page.goto('/today')
    const link = page.getByTestId('settings-link')
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', SETTINGS_ITEM.href)

    await link.click()
    await page.waitForURL(`**${SETTINGS_ITEM.href}`)
    await expect(link).toHaveAttribute('aria-current', 'page')
    await expect(page.getByTestId('section-tabs')).toHaveCount(0)
  })

  test('every nav is labelled for assistive technology', async ({ page }, testInfo) => {
    await page.goto('/dsa')
    await expect(
      page.getByTestId(isMobile(testInfo.project.name) ? 'bottom-nav' : 'side-nav'),
    ).toHaveAttribute('aria-label', 'Workspaces')
  })
})
