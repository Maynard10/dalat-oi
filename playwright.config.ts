import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
// E2E_BASE_URL lets the same suite run against the live GitHub Pages site.
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}/dalat-oi/`

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure', locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: `npx vite preview --port ${PORT} --strictPort`, url: `http://localhost:${PORT}/dalat-oi/`, reuseExistingServer: !process.env.CI, timeout: 60_000 },
})
