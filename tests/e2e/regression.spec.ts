import { expect, test, type Page } from '@playwright/test'

/** Regression tests for the bugs reported in the 12/2026 field test, plus responsive screenshots. */

const vnd = (s: string | null) => Number((s ?? '').replace(/[^\d]/g, ''))

async function setPlanner(page: Page, o: { days?: number; people?: number; transport?: string; budget?: number; base?: string }) {
  if (o.days) await page.locator('#days').selectOption(String(o.days))
  if (o.people) await page.locator('#people').fill(String(o.people))
  if (o.transport) await page.locator('#transport').selectOption(o.transport)
  if (o.budget) await page.locator('#budget').fill(String(o.budget))
  if (o.base) await page.locator('#base').selectOption(o.base)
}

async function pin(page: Page, slug: string) {
  await page.goto(`./dia-diem/${slug}/`)
  await page.getByRole('button', { name: /Ghim cho lịch trình|Thêm vào lịch trình/ }).click()
}

async function build(page: Page) {
  await page.getByRole('button', { name: /Tạo lịch trình/ }).click()
  await expect(page.getByRole('list', { name: /Lịch trình ngày 1/ })).toBeVisible({ timeout: 10_000 })
}

test('reported case: 1 day, 2 people, walking, 150k, pinned Bánh căn Lệ stays within budget', async ({ page }) => {
  await pin(page, 'banh-can-le')
  await page.goto('./lich-trinh/')
  await setPlanner(page, { days: 1, people: 2, transport: 'walk', budget: 150_000, base: 'center' })
  await build(page)
  const perPerson = vnd(await page.getByTestId('cost-per-person').textContent())
  expect(perPerson).toBeGreaterThan(0)
  expect(perPerson).toBeLessThanOrEqual(150_000)
  await expect(page.getByTestId('budget-warning')).toHaveCount(0)
  await expect(page.getByRole('progressbar')).toBeVisible()
  const day = page.getByRole('list', { name: /Lịch trình ngày 1/ })
  await expect(day.getByText('Bánh căn Lệ').first()).toBeVisible()
  await expect(day.getByText(/Kem bơ|Sữa đậu nành/)).toHaveCount(0)
  // Walking legs are short: no "far" warnings in the timeline.
  await expect(day.getByText(/chặng này xa/i)).toHaveCount(0)
})

test('pinned places over the budget are kept and the overage is shown', async ({ page }) => {
  await pin(page, 'lau-ga-la-e-668')
  await page.goto('./lich-trinh/')
  await setPlanner(page, { days: 1, people: 1, budget: 150_000 })
  await build(page)
  await expect(page.getByRole('list', { name: /Lịch trình ngày 1/ }).getByText(/Lẩu gà lá é 668/).first()).toBeVisible()
  const warning = page.getByTestId('budget-warning')
  await expect(warning).toBeVisible()
  await expect(warning).toContainText(/vượt \d/i)
  await expect(page.getByText('Vượt ngân sách')).toBeVisible()
})

test('hotpot is priced per pot and shared by the group', async ({ page }) => {
  await pin(page, 'lau-ga-la-e-668')
  await page.goto('./lich-trinh/')
  await setPlanner(page, { days: 1, people: 2, budget: 500_000 })
  await build(page)
  const stop = page.getByRole('list', { name: /Lịch trình ngày 1/ }).locator('li', { hasText: 'Lẩu gà lá é 668' }).first()
  await expect(stop).toContainText(/nồi/)
  // 250.000đ/nồi shared by 2, not 250.000đ each.
  await expect(stop).toContainText(/125k\/người|125\.000/)
  await expect(stop).toContainText(/cả nhóm 2 người khoảng 250k/)
})

test('search "banh can" returns bánh căn stalls only, related suggestions apart', async ({ page }) => {
  await page.goto('./kham-pha/?q=banh+can')
  const main = page.locator('main')
  await expect(main.getByRole('heading', { name: /Bánh căn/ }).first()).toBeVisible()
  // Result cards only: related suggestions live in their own aside.
  const results = main.locator('article:not([data-testid="related-results"] article)')
  for (const bad of ['Hostel', 'Langbiang', 'Mongo Land', 'Đồi Đa Phú', 'Cầu Đất Farm', 'Thung lũng Tình Yêu'])
    await expect(results.filter({ hasText: bad }), `"${bad}" listed as a bánh căn result`).toHaveCount(0)
  expect(await results.count()).toBeGreaterThanOrEqual(5)
  expect(await results.count()).toBeLessThanOrEqual(8)
})

test('"cf chill" and "lau ga la e" find what people mean', async ({ page }) => {
  await page.goto('./kham-pha/?q=lau+ga+la+e')
  await expect(page.locator('main article').first()).toContainText(/Lẩu gà lá é/)
  await page.goto('./kham-pha/?q=cf+chill')
  await expect(page.getByText(/^\d+ kết quả$/)).toBeVisible()
  await expect(page.locator('main article').nth(3)).toBeVisible()
})

test.describe('without service worker', () => {
  // The service worker would fetch the chunk itself, out of reach of page.route.
  test.use({ serviceWorkers: 'block' })
  test('the place list keeps working when the map cannot load', async ({ page }) => {
    await page.route(/\/assets\/(SafePlaceMap|PlaceMap|leaflet)[^/]*\.js$/, (r) => r.abort())
    await page.goto('./ban-do/')
    await expect(page.getByText('Bản đồ chưa tải được')).toBeVisible({ timeout: 10_000 })
    // On phones the list sits behind the "Danh sách" toggle.
    const toggle = page.getByRole('button', { name: /^Danh sách \(\d+\)/ })
    if (await toggle.isVisible()) await toggle.click()
    await expect(page.getByRole('button', { name: /Xem .* trên bản đồ/ }).first()).toBeVisible()
  })
})

test('a shared itinerary link opens the same plan', async ({ page, context }) => {
  await page.goto('./lich-trinh/')
  await setPlanner(page, { days: 1, people: 2 })
  await build(page)
  const first = (await page.getByRole('list', { name: /Lịch trình ngày 1/ }).locator('a.font-display').first().textContent())?.trim()
  await page.evaluate(() => {
    ;(navigator as Navigator & { share: unknown }).share = async (d: ShareData) => {
      ;(window as unknown as { __shared: string }).__shared = d.url!
    }
  })
  await page.getByRole('button', { name: /Chia sẻ/ }).first().click()
  const url = await page.waitForFunction(() => (window as unknown as { __shared?: string }).__shared).then((h) => h.jsonValue())
  const other = await context.browser()!.newContext()
  const p2 = await other.newPage()
  await p2.goto(url as string)
  await expect(p2.getByRole('list', { name: /Lịch trình ngày 1/ }).locator('a.font-display').first()).toHaveText(first!, { timeout: 10_000 })
  await other.close()
})

test('every page loads directly (refresh) with a heading', async ({ page }) => {
  test.setTimeout(90_000)
  for (const path of ['', 'kham-pha/', 'kham-pha/?danh-muc=cafe', 'dia-diem/banh-can-le/', 'ban-do/', 'lich-trinh/', 'yeu-thich/', 'cam-nang/', 'thoi-tiet/', 'hom-nay-di-dau/', 'nguon/']) {
    const res = await page.goto(`./${path}`)
    expect(res?.status(), path).toBeLessThan(400)
    await expect(page.locator('h1').first(), path).toBeVisible()
  }
})

const WIDTHS = [360, 390, 430, 768, 1440, 1920]
for (const width of WIDTHS) {
  test(`layout at ${width}px: no horizontal overflow, screenshots`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'widths are set explicitly; run once in the desktop project')
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: width < 768 ? 800 : 900 })
    const pages: [string, string][] = [
      ['home', './'],
      ['explore', './kham-pha/?q=banh+can'],
      ['place', './dia-diem/lau-ga-la-e-668/'],
      ['planner', './lich-trinh/?mau=1-ngay'],
    ]
    for (const [name, path] of pages) {
      await page.goto(path)
      if (name === 'planner') await build(page)
      await page.waitForTimeout(500)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `horizontal overflow on ${name} at ${width}px`).toBeLessThanOrEqual(0)
      await page.screenshot({ path: `test-results/screens/${width}-${name}.png`, fullPage: name !== 'home' })
    }
  })
}
