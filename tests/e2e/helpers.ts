import { expect, type Locator, type Page, type TestInfo } from '@playwright/test'
import { ALL_TABS, SETTINGS_ITEM, workspaceFor } from '../../lib/nav'

export const STORAGE_KEY = 'aeg.progress.v1'

export const STATIC_ROUTES = [
  '/',
  '/today',
  '/dashboard',
  '/roadmap',
  '/courses',
  '/dsa',
  '/system-design',
  '/lld',
  '/ai-ml',
  '/projects',
  '/reading',
  '/feed',
  '/cs-fundamentals',
  '/hardware',
  '/behavioural',
  '/companies',
  '/mock',
  '/revise',
  '/revise/sheets',
  '/settings',
  '/syllabus',
  '/capstones',
  '/job-market',
  '/question-bank',
  '/hobbies',
  '/hobbies-analytics',
  '/sign-in',
  '/sign-up',
  '/kit',
  '/offline',
] as const

export const DYNAMIC_ROUTES = [
  '/courses/neural-networks-end-to-end',
  '/courses/neural-networks-end-to-end/part-vi',
  '/cs-fundamentals/networking',
  '/hardware/memory-hierarchy',
  '/dsa/arrays-hashing',
  '/system-design/caching',
  '/lld/solid',
  '/lld/parking-lot',
  '/ai-ml/transformers',
  '/projects/rag',
  '/revise/transformers',
  '/companies/google',
  '/syllabus/7',
  '/syllabus/7/7-1-1',
  '/syllabus/7/notes/7-1',
] as const

export const ALL_ROUTES = [...STATIC_ROUTES, ...DYNAMIC_ROUTES]

export const DAY_1 = {
  problems: ['Contains Duplicate', 'Valid Anagram'],
  firstProblemId: 'dsa-217-contains-duplicate',
  firstProblemUrl: 'https://leetcode.com/problems/contains-duplicate/',
  patternPage: '/dsa/arrays-hashing',
  studyLabel: 'Load balancing and API gateways',
  dsaMinutesEach: 30,
}

export type ThemeChoice = 'dark' | 'light' | 'system'

export interface Seed {
  startDate?: string | null
  completed?: Record<string, string>
  hours?: Record<string, number>
  theme?: ThemeChoice
}

export function todayIso(): string {
  const n = new Date()
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
}

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d) + n * 86_400_000)
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

export function isMonday(iso: string): boolean {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 1
}

export function envelope(seed: Seed = {}): string {
  return JSON.stringify({
    state: {
      version: 1,
      startDate: seed.startDate ?? null,
      completed: seed.completed ?? {},
      hours: seed.hours ?? {},
      settings: { theme: seed.theme ?? 'dark' },
    },
    version: 0,
  })
}

export async function seedProgress(page: Page, seed: Seed = {}): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      const latch = '__aeg_e2e_seeded__'
      if (window.sessionStorage.getItem(latch)) return
      window.sessionStorage.setItem(latch, '1')
      window.localStorage.setItem(key, value)
    },
    [STORAGE_KEY, envelope(seed)] as const,
  )
}

export async function seedDayOne(page: Page, extra: Seed = {}): Promise<void> {
  await seedProgress(page, { startDate: todayIso(), ...extra })
}

export async function readStoredBlob(page: Page): Promise<{
  startDate: string | null
  completed: Record<string, string>
  settings: { theme: ThemeChoice }
}> {
  const raw = await page.evaluate((k) => window.localStorage.getItem(k), STORAGE_KEY)
  expect(raw, 'progress blob should exist in localStorage').not.toBeNull()
  return JSON.parse(raw!).state
}

export function isMobile(testInfo: TestInfo): boolean {
  return testInfo.project.name === 'mobile'
}

export const SECTION_HREFS = ALL_TABS.map((t) => t.href)

export async function navigateInApp(page: Page, testInfo: TestInfo, href: string): Promise<void> {
  if (href === SETTINGS_ITEM.href) {
    await page.getByTestId('settings-link').click()
    await page.waitForURL(`**${href}`)
    return
  }

  const workspace = workspaceFor(href)
  if (!workspace) throw new Error(`${href} is in no workspace`)
  const mobile = isMobile(testInfo)
  const tabs = page.getByTestId(mobile ? 'section-tabs' : 'side-nav-tabs')

  if (mobile) {
    const link = page.getByTestId('bottom-nav').locator(`a[data-workspace="${workspace.id}"]`)
    if ((await link.getAttribute('data-active')) !== 'true') {
      await link.click()
      await expect(link).toHaveAttribute('data-active', 'true')
    }
  } else if ((await page.getByTestId('workspace-name').textContent()) !== workspace.label) {
    await page.getByTestId('workspace-menu-button').click()
    await page.getByTestId('workspace-menu').locator(`a[data-workspace="${workspace.id}"]`).click()
    await expect(page.getByTestId('workspace-name')).toHaveText(workspace.label)
  }
  await tabs.locator(`a[href="${href}"]`).click()
  await page.waitForURL(`**${href}`)
}

export async function waitForToday(page: Page): Promise<void> {
  await expect(
    page
      .getByText(/Day \d+ of 180/)
      .or(page.getByRole('heading', { name: 'Set your start date' })),
  ).toBeVisible()
}

export async function meterValue(page: Page, label: string): Promise<number> {
  const bar = page.getByRole('progressbar', { name: label })
  await expect(bar).toBeVisible()
  return Number(await bar.getAttribute('aria-valuenow'))
}

export function rowFor(page: Page, itemId: string): Locator {
  return page.locator(`label[data-item-id="${itemId}"]`)
}

export async function expectChecked(page: Page, itemId: string, checked: boolean): Promise<void> {
  const row = rowFor(page, itemId)
  await expect(row).toHaveAttribute('data-completed', checked ? 'true' : 'false')
  await expect(row.locator('input[type="checkbox"]')).toBeChecked({ checked })
}

export type Rgb = [number, number, number]

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export async function sampleAverageColor(page: Page, box: Box): Promise<Rgb> {
  const clip = {
    x: Math.max(0, Math.round(box.x)),
    y: Math.max(0, Math.round(box.y)),
    width: Math.max(1, Math.round(box.width)),
    height: Math.max(1, Math.round(box.height)),
  }
  const png = await page.screenshot({ clip, animations: 'disabled', scale: 'device' })
  return page.evaluate(async (b64) => {
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i)
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(bitmap, 0, 0)
    const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height)
    let r = 0
    let g = 0
    let bl = 0
    const n = data.length / 4
    for (let i = 0; i < data.length; i += 4) {
      r += data[i]
      g += data[i + 1]
      bl += data[i + 2]
    }
    return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)] as [number, number, number]
  }, png.toString('base64'))
}

export function parseRgb(value: string): Rgb {
  const m = value.match(/-?[\d.]+/g)
  if (!m || m.length < 3) throw new Error(`Cannot parse colour: ${value}`)
  return [Number(m[0]), Number(m[1]), Number(m[2])]
}

export function relativeLuminance([r, g, b]: Rgb): number {
  const f = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

export const rgbText = (c: Rgb) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`
