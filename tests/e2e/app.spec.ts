import { expect, test, type Page } from '@playwright/test'

const errors: string[] = []
function trackErrors(page: Page) {
  errors.length = 0
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    // Third-party tile/weather hiccups are not app errors.
    if (m.type() === 'error' && !/tile\.openstreetmap|open-meteo|Failed to load resource/i.test(m.text())) errors.push(m.text())
  })
}

test.beforeEach(async ({ page }) => trackErrors(page))
test.afterEach(() => expect(errors, errors.join('\n')).toEqual([]))

test('home renders hero, search suggestions work without accents', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle(/Đà Lạt Ơi!/)
  await expect(page.getByRole('heading', { level: 1, name: /Đà Lạt Ơi!/ })).toBeVisible()
  const box = page.getByRole('combobox').first()
  await box.fill('ho xuan huong')
  const option = page.getByRole('option', { name: /Hồ Xuân Hương/ }).first()
  await expect(option).toBeVisible()
  await option.click()
  await expect(page).toHaveURL(/dia-diem\/ho-xuan-huong/)
  await expect(page.getByRole('heading', { level: 1, name: 'Hồ Xuân Hương' })).toBeVisible()
})

test('place page works on direct load and has working actions', async ({ page }) => {
  await page.goto('./dia-diem/ho-xuan-huong/')
  await expect(page.getByRole('heading', { level: 1, name: 'Hồ Xuân Hương' })).toBeVisible()
  const dir = page.getByRole('link', { name: /Chỉ đường bằng Google Maps/ })
  await expect(dir).toHaveAttribute('href', /google\.com\/maps\/dir\/\?api=1&destination=11\.9/)
  await page.getByRole('button', { name: /^Lưu Hồ Xuân Hương/ }).first().click()
  await expect(page.getByRole('button', { name: /^Bỏ lưu Hồ Xuân Hương/ }).first()).toBeVisible()
  await page.goto('./yeu-thich/')
  await expect(page.getByRole('link', { name: /Hồ Xuân Hương/ }).first()).toBeVisible()
})

test('explore filters sync with the URL and narrow results', async ({ page, isMobile }) => {
  await page.goto('./kham-pha/')
  const count = page.locator('[aria-live="polite"] .tabular-nums').first()
  const before = Number(await count.textContent())
  expect(before).toBeGreaterThanOrEqual(100)
  if (isMobile) {
    await page.getByRole('button', { name: /Bộ lọc/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: /Cà phê/ }).first().click()
    await page.getByRole('dialog').getByRole('button', { name: /^Xem \d+ kết quả/ }).click()
  } else {
    await page.getByRole('complementary').getByRole('button', { name: /Cà phê/ }).first().click()
  }
  await expect(page).toHaveURL(/danh-muc=cafe/)
  // The URL updates inside a transition, before the list re-renders: wait for the count.
  await expect(count).not.toHaveText(String(before))
  const after = Number(await count.textContent())
  expect(after).toBeLessThan(before)
  expect(after).toBeGreaterThan(0)
  await page.reload()
  await expect(page).toHaveURL(/danh-muc=cafe/)
  await expect(count).toHaveText(String(after))
})

test('map page shows markers', async ({ page }) => {
  await page.goto('./ban-do/')
  await expect(page.locator('.leaflet-container')).toBeVisible()
  await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap')
  await expect(page.locator('img.leaflet-tile-loaded').first()).toBeVisible({ timeout: 15_000 })
  // The map must fit the viewport, not stretch to the list's height.
  const mapBox = await page.locator('.leaflet-container').first().boundingBox()
  expect(mapBox!.height).toBeLessThanOrEqual(page.viewportSize()!.height)
})

test('planner builds a plan, reorders with buttons and persists', async ({ page }) => {
  await page.goto('./lich-trinh/')
  await page.getByRole('button', { name: /Tạo lịch trình/ }).click()
  const list = page.getByRole('list', { name: /Lịch trình ngày 1/ })
  await expect(list).toBeVisible({ timeout: 10_000 })
  const items = list.locator(':scope > div > li')
  expect(await items.count()).toBeGreaterThanOrEqual(4)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow, 'planner overflows horizontally').toBeLessThanOrEqual(0)
  const second = (await items.nth(1).locator('a.font-display').textContent())?.trim()
  await items.nth(1).getByRole('button', { name: /Tùy chọn cho/ }).click()
  await page.getByRole('button', { name: 'Lên trước' }).click()
  await expect(items.nth(0).locator('a.font-display')).toHaveText(second!)
  await page.reload()
  await expect(page.getByRole('list', { name: /Lịch trình ngày 1/ }).locator(':scope > div > li').nth(0).locator('a.font-display')).toHaveText(second!)
})

test('planner PDF export downloads a file', async ({ page }) => {
  await page.goto('./lich-trinh/?mau=2n1d')
  await page.getByRole('button', { name: /Tạo lịch trình/ }).click()
  await expect(page.getByRole('list', { name: /Lịch trình ngày 1/ })).toBeVisible({ timeout: 10_000 })
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Xuất PDF/ }).click()])
  expect(download.suggestedFilename()).toMatch(/lich-trinh-da-lat-2-ngay\.pdf/)
})

test('dark mode toggle is remembered', async ({ page, isMobile }) => {
  test.skip(isMobile, 'toggle lives in the mobile menu; covered on desktop')
  await page.goto('./')
  const html = page.locator('html')
  const wasDark = (await html.getAttribute('class'))?.includes('dark') ?? false
  await page.getByRole('button', { name: wasDark ? /giao diện sáng/ : /giao diện tối/ }).click()
  await expect(html).toHaveClass(wasDark ? /^(?!.*dark)/ : /dark/)
  await page.reload()
  await expect(html).toHaveClass(wasDark ? /^(?!.*dark)/ : /dark/)
})

test('random picker lands on a place', async ({ page }) => {
  await page.goto('./hom-nay-di-dau/')
  await page.getByRole('radio', { name: 'Đi cà phê' }).click()
  await page.getByRole('button', { name: /Chọn giúp tôi/ }).click()
  await expect(page.getByRole('link', { name: /Xem chi tiết|Chi tiết/ })).toBeVisible({ timeout: 10_000 })
})

test('unknown routes show the 404 page', async ({ page }) => {
  await page.goto('./khong-co-trang-nay')
  await expect(page.getByRole('heading', { name: /Lạc giữa sương mù/ })).toBeVisible()
})

test('mobile bottom navigation is present and no page overflows horizontally', async ({ page, isMobile }) => {
  test.setTimeout(90_000)
  test.skip(!isMobile, 'mobile only')
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: 'Điều hướng nhanh' })
  await expect(nav).toBeVisible()
  for (const name of ['Trang chủ', 'Khám phá', 'Bản đồ', 'Lịch trình', 'Yêu thích']) await expect(nav.getByRole('link', { name })).toBeVisible()
  for (const path of ['./', './kham-pha/?danh-muc=food', './kham-pha/?che-do=list', './dia-diem/ho-xuan-huong/', './ban-do/', './lich-trinh/', './yeu-thich/', './cam-nang/', './thoi-tiet/', './hom-nay-di-dau/', './nguon/']) {
    await page.goto(path)
    await page.waitForTimeout(400)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0)
  }
})
