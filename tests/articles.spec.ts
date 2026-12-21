import { expect, snackbar, test } from './app'

test('the feeds are pages: back returns to the previous one', async ({ page, app }) => {
  await app.open('articles/')
  const tabs = page.getByRole('navigation', { name: 'Feeds' })
  await tabs.getByRole('link', { name: 'Following' }).click()
  await expect(page).toHaveURL(/\/articles\/following\/$/)
  await expect(page.getByRole('heading', { name: 'From people you follow' })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/articles\/$/)
  await expect(tabs.getByRole('link', { name: 'For you' })).toHaveAttribute('aria-current', 'page')
})

test('topics filter the feed and stay when the tab changes', async ({ page, app }) => {
  await app.open('articles/')
  const topics = page.getByRole('toolbar', { name: 'Topics' })
  await topics.getByRole('button', { name: 'Books' }).click()
  await expect(page.getByRole('heading', { name: /Latest · Books/ })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Articles' }).getByRole('listitem')).toHaveCount(1)
  await page.getByRole('navigation', { name: 'Feeds' }).getByRole('link', { name: 'Following' }).click()
  await expect(topics.getByRole('button', { name: 'Books' })).toHaveAttribute('aria-pressed', 'true')
})

test('a saved article is still there after a reload', async ({ page, app }) => {
  await app.open('articles/how-to-borrow-a-tent/')
  await page.getByRole('main').getByRole('button', { name: /^Save "How to borrow a tent/ }).click()
  await expect(snackbar(page, 'Saved for later')).toBeVisible()
  await app.open('articles/saved/')
  await expect(page.getByRole('list', { name: 'Articles' }).getByRole('link', { name: /How to borrow a tent/ })).toBeVisible()
})

test('Featured is a carousel with its ends', async ({ page, app }) => {
  test.skip(test.info().project.name === 'desktop', 'every item fits: no buttons')
  await app.open('articles/')
  const featured = page.getByRole('region', { name: 'Featured' })
  await expect(featured).toHaveAttribute('aria-roledescription', 'carousel')
  const [previous, next] = [featured.getByRole('button', { name: /previous/i }), featured.getByRole('button', { name: /next/i })]
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(previous).toBeEnabled()
  for (let i = 0; i < 4 && (await next.isEnabled()); i++) {
    await next.click()
    await page.waitForTimeout(300)
  }
  await expect(next).toBeDisabled()
})

test('Share uses the system sheet when there is one', async ({ page, app }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async (data: ShareData) => void (document.title = `shared ${data.url}`) })
  })
  await app.open('articles/how-to-borrow-a-tent/')
  await page.getByRole('button', { name: 'Share' }).click()
  await expect(page).toHaveTitle(/^shared .*\/articles\/how-to-borrow-a-tent\/$/)
})
