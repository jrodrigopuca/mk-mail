import { box, expect, hydrated, test } from './app'

const ROUTES = [
  '', 'inbox/4/', 'messages/', 'messages/coast-crew/', 'articles/', 'articles/following/', 'articles/saved/',
  'articles/chasing-fog-on-the-ridge/', 'groups/', 'groups/book-club/', 'groups/book-club/about/', 'settings/',
]

test('the list and the detail share the window only when there is room', async ({ page, app }) => {
  await app.open('')
  await expect(page.getByRole('list', { name: 'Emails' })).toBeVisible()
  await expect(page.locator('#email-detail')).toBeVisible({ visible: !app.phone })

  await app.open('inbox/4/')
  await expect(page.locator('#email-detail')).toBeVisible()
  await expect(page.getByRole('list', { name: 'Emails' })).toBeVisible({ visible: !app.phone })
  await expect(page.getByRole('link', { name: 'Back to Inbox' })).toBeVisible({ visible: app.phone })
})

test('the navigation is a bar at the bottom on a phone and a rail at the start elsewhere', async ({ page, app, viewport }) => {
  await app.open('')
  const nav = await box(app.nav)
  if (app.phone) {
    expect(nav.width).toBeCloseTo(viewport!.width, 0)
    expect(nav.y + nav.height).toBeCloseTo(viewport!.height, 0)
  } else {
    expect(nav.x).toBeCloseTo(0, 0)
    expect(nav.height).toBeGreaterThan(viewport!.height * 0.9)
  }
  // Icons only: the names are for screen readers.
  for (const name of ['Inbox', 'Articles', 'Direct Messages', 'Groups']) {
    await expect(app.nav.getByRole('link', { name })).toBeVisible()
  }
  await expect(app.nav.getByRole('link', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page')
  await app.nav.getByRole('link', { name: 'Groups' }).click()
  await expect(page).toHaveURL(/\/groups\/$/)
  await expect(app.nav.getByRole('link', { name: 'Groups' })).toHaveAttribute('aria-current', 'page')
})

for (const route of ROUTES) {
  test(`/${route} opens directly, with one main landmark and nothing cut off`, async ({ page, app }) => {
    const response = await page.goto(route || './')
    expect(response!.status()).toBe(200)
    await hydrated(page)
    await expect(page.getByRole('main')).toHaveCount(1)
    const sizes = app.phone ? [page.viewportSize()!, { width: 320, height: 640 }] : [page.viewportSize()!]
    for (const size of sizes) {
      await page.setViewportSize(size)
      const overflow = () =>
        page.evaluate(() =>
          [document.documentElement, ...document.querySelectorAll('.mk-pane')].map((e) => e.scrollWidth - e.clientWidth).filter((d) => d > 1),
        )
      await expect.poll(overflow, `sideways scroll at ${size.width} px`).toEqual([])
    }
  })
}

test('an unknown path shows "Page not found"', async ({ page }) => {
  const response = await page.goto('nope/')
  expect(response!.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to Inbox' }).click()
  await expect(page.getByRole('list', { name: 'Emails' })).toBeVisible()
})

test('turning a tablet keeps the open email and the place in the list', async ({ page, app, viewport }) => {
  test.skip(test.info().project.name !== 'tablet', 'a tablet turns; a phone keeps one pane')
  await app.open('inbox/4/')
  const list = page.locator('.mk-pane').filter({ has: page.getByRole('list', { name: 'Emails' }) })
  // A place that also exists in the taller portrait window (its list scrolls 70 px at most).
  await list.evaluate((e) => e.scrollTo(0, 60))
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBe(60)

  await page.setViewportSize({ width: viewport!.height, height: viewport!.width })
  await expect(page.locator('#email-detail')).toBeVisible()
  await expect(list).toBeHidden()
  await expect(page.getByRole('link', { name: 'Back to Inbox' })).toBeVisible()

  await page.setViewportSize(viewport!)
  await expect(page).toHaveURL(/\/inbox\/4\/$/)
  await expect(page.locator('#email-detail')).toContainText('Coast trip')
  await expect(list).toBeVisible()
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBe(60)
})

test('a phone in landscape has the bar and two panes', async ({ page, app }) => {
  test.skip(!app.phone, 'phones only')
  await page.setViewportSize({ width: 860, height: 400 })
  await app.open('')
  await expect(page.getByRole('list', { name: 'Emails' })).toBeVisible()
  await expect(page.locator('#email-detail')).toBeVisible()
  const nav = await box(app.nav)
  expect(nav.y + nav.height).toBeCloseTo(400, 0)
})

test('the rail opens the expanded navigation, and Escape closes it', async ({ page, app }) => {
  test.skip(app.phone, 'the bar has no menu button')
  await app.open('')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  const rail = page.getByRole('dialog', { name: 'Reply' })
  await expect(rail).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(rail).toBeHidden()
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await rail.getByRole('link', { name: 'Settings' }).click()
  await expect(page).toHaveURL(/\/settings\/$/)
})
