import { expect, test } from '@playwright/test'
import { navigateInApp, readStoredBlob, seedDayOne } from './helpers'

/**
 * The Syllabus workspace: the timeline, a chapter's topic list, a topic
 * article, and the job-market lists. Ticks share the one progress store, so a
 * topic ticked on its article shows as done on its chapter and the timeline.
 */
test.describe('syllabus', () => {
  test.beforeEach(async ({ page }) => {
    await seedDayOne(page)
  })

  test('the workspace is reachable from the switcher and lands on the timeline', async ({ page }, testInfo) => {
    await page.goto('/today')
    await navigateInApp(page, testInfo, '/syllabus')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('the complete syllabus')
    await expect(page.locator('[data-chapter]')).toHaveCount(22)
  })

  test('the track filter hides the other track and keeps the shared chapters', async ({ page }) => {
    await page.goto('/syllabus')
    await page.getByRole('group', { name: 'Track' }).getByRole('button', { name: 'FDE' }).click()
    await expect(page.locator('[data-track="aie"]')).toHaveCount(0)
    await expect(page.locator('[data-track="fde"]')).toHaveCount(4)
    await expect(page.locator('[data-track="core"]')).toHaveCount(14)
  })

  test('a topic ticked on its article is done on its chapter and persists', async ({ page }) => {
    await page.goto('/syllabus/7/7-1-1')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'TL;DR', level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Resources', level: 2 })).toBeVisible()

    const tick = page.locator('label[data-item-id="syl-7.1.1"]')
    await tick.click()
    await expect(tick).toHaveAttribute('data-completed', 'true')
    expect((await readStoredBlob(page)).completed['syl-7.1.1']).toBeTruthy()

    await page.getByRole('link', { name: /Ch 7 ·/ }).click()
    await page.waitForURL('**/syllabus/7')
    await expect(page.locator('label[data-item-id="syl-7.1.1"]')).toHaveAttribute('data-completed', 'true')

    await page.reload()
    await expect(page.locator('label[data-item-id="syl-7.1.1"] input')).toBeChecked()
  })

  test('the level filter shows only advanced topics', async ({ page }) => {
    await page.goto('/syllabus/7')
    const all = await page.locator('[data-topic]').count()
    await page.getByRole('group', { name: 'Level' }).getByRole('button', { name: 'Advanced' }).click()
    const adv = page.locator('[data-topic]')
    await expect(adv.first()).toBeVisible()
    expect(await adv.count()).toBeLessThan(all)
    await expect(page.locator('[data-topic][data-level="core"]')).toHaveCount(0)
  })

  test('next walks into the following topic', async ({ page }) => {
    await page.goto('/syllabus/7/7-1-1')
    await page.getByRole('navigation', { name: 'Topics' }).getByRole('link').last().click()
    await page.waitForURL('**/syllabus/7/7-1-2')
  })

  test('Back goes up one level: topic to chapter to timeline', async ({ page }, testInfo) => {
    await page.goto('/syllabus/7/7-1-1')
    const back = page.getByTestId('back-link')
    await expect(back).toHaveText('Chapter 7')
    await back.click()
    await page.waitForURL('**/syllabus/7')
    await expect(page.getByTestId('back-link')).toHaveText('Timeline')
    await page.getByTestId('back-link').click()
    await page.waitForURL(/\/syllabus$/)
    await expect(page.getByTestId('back-link')).toHaveCount(0)

    if (testInfo.project.name === 'mobile') {
      // The pinned top-bar arrow does the same, wherever you have scrolled to.
      await page.goto('/syllabus/7/7-1-1')
      await page.mouse.wheel(0, 4000)
      await page.getByTestId('topbar-back').click()
      await page.waitForURL('**/syllabus/7')
    }
  })

  test('Settings has a Back button', async ({ page }) => {
    await page.goto('/syllabus')
    await page.getByTestId('settings-link').click()
    await page.waitForURL('**/settings')
    await page.getByTestId('back-link').click()
    await page.waitForURL(/\/syllabus$/)
  })

  test('Done, next topic ticks this one and opens the next', async ({ page }) => {
    await page.goto('/syllabus/7/7-1-1')
    await page.getByTestId('done-and-next').click()
    await page.waitForURL('**/syllabus/7/7-1-2')
    expect((await readStoredBlob(page)).completed['syl-7.1.1']).toBeTruthy()
  })

  test('a module reads as one page of notes, linked from its chapter', async ({ page }) => {
    await page.goto('/syllabus/7')
    await page.getByRole('link', { name: /Read module 7\.1 .* as notes/ }).click()
    await page.waitForURL('**/syllabus/7/notes/7-1')
    await expect(page.locator('section[id^="t-7-1-"]')).toHaveCount(5)
    await expect(page.getByTestId('back-link')).toHaveText('Chapter 7')
  })

  test('Today points at the next unfinished topic', async ({ page }) => {
    await page.goto('/today')
    const card = page.getByTestId('continue-syllabus')
    await expect(card).toContainText('1.1.1')
    await card.getByRole('link', { name: 'Read next topic' }).click()
    await page.waitForURL('**/syllabus/1/1-1-1')
  })

  test('the question bank shows nothing personal when signed out', async ({ page }) => {
    await page.goto('/question-bank')
    await expect(page.getByTestId('bank-signed-out')).toBeVisible()
    await expect(page.getByText('Flag on the resume')).toHaveCount(0)
  })

  test('job-market search narrows the postings', async ({ page }) => {
    await page.goto('/job-market')
    const count = page.getByTestId('postings-count')
    await expect(count).toHaveText(/^129 of 129$/)
    await page.getByRole('searchbox').fill('Palantir')
    await expect(count).not.toHaveText(/^129 of/)
  })
})
