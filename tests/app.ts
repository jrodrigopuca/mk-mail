import { test as base, expect, type Locator, type Page } from '@playwright/test'

interface App {
  /** Goes to a path of the app (`'inbox/4/'`, or `''` for the inbox) and waits until it is interactive. */
  open: (path: string) => Promise<void>
  /** One pane at a time and the navigation bar (a phone). */
  phone: boolean
  /** The navigation: a bar or a rail. */
  nav: Locator
}

/** Every test also fails if the page logs an error or a warning (matekit's diagnostics, hydration). */
export const test = base.extend<{ app: App; cleanConsole: void }>({
  cleanConsole: [
    async ({ page }, use) => {
      const problems: string[] = []
      const add = (text: string) => {
        // A 404 is the point of the "Page not found" test, and the engines log it as an error.
        if (/status of 404/.test(text)) return
        // WebKit's words for a prefetch cut short by leaving the page (Next's links prefetch).
        if (/due to access control checks/.test(text)) return
        // On purpose, for Android (app/layout.tsx); WebKit says it does not know it (on Linux, not on macOS).
        if (/^Viewport argument key "interactive-widget" not recognized/.test(text)) return
        problems.push(text)
      }
      page.on('pageerror', (e) => add(String(e)))
      page.on('console', (m) => {
        if (['error', 'warning'].includes(m.type())) add(m.text())
      })
      await use()
      expect(problems, 'errors and warnings in the console').toEqual([])
    },
    { auto: true },
  ],
  app: async ({ page, viewport }, use) => {
    await use({
      open: async (path) => {
        await page.goto(path || './')
        await hydrated(page)
      },
      phone: viewport!.width < 600,
      nav: page.getByRole('navigation', { name: 'Main' }),
    })
  },
})

/** The HTML is there before React: a tap before it hydrates does nothing. */
export async function hydrated(page: Page) {
  await page.waitForFunction(() => {
    const buttons = [...document.querySelectorAll('button')]
    return buttons.length > 0 && buttons.every((b) => Object.keys(b).some((k) => k.startsWith('__reactProps')))
  })
}

export async function box(locator: Locator) {
  const b = await locator.boundingBox()
  if (!b) throw new Error(`Not visible: ${locator}`)
  return b
}

/** The snackbar with this text (its live region repeats it, so not `getByText` alone). */
export const snackbar = (page: Page, text: string | RegExp) => page.locator('.mk-snackbar').filter({ hasText: text })

export { expect }
