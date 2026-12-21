import { defineConfig, devices } from '@playwright/test'

// The tests run against the static export, as GitHub Pages serves it: `pnpm build` first.
// Not 4173 (`pnpm serve`), so a server left open does not get in the way.
const PORT = 4174

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A retry in CI only to record a trace; a test that needs it is reported as flaky.
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/mk-mail/`,
    locale: 'en-US',
    timezoneId: 'UTC',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  // Emulated devices: the window, the touch input and the engine. Not the on-screen keyboard, the safe
  // areas or a screen reader: those stay in docs/device-checklist.md.
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
    { name: 'tablet', use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `node scripts/serve-out.mjs ${PORT}`,
    url: `http://localhost:${PORT}/mk-mail/`,
    reuseExistingServer: false,
  },
})
