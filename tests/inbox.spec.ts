import { box, expect, snackbar, test } from './app'

const email = (name: string) => new RegExp(`^${name.replace(/[?()]/g, '\\$&')}`)

test('going back from an email returns to the same place in the list', async ({ page, app }) => {
  test.skip(!app.phone, 'with two panes the list never leaves')
  await app.open('')
  const list = page.locator('.mk-pane').filter({ has: page.getByRole('list', { name: 'Emails' }) })
  await list.evaluate((e) => e.scrollTo(0, 300))
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBe(300)
  await page.getByRole('link', { name: email('Dessert idea') }).click()
  await expect(page).toHaveURL(/\/inbox\/6\/$/)
  await expect(page.locator('#email-title')).toHaveText('Dessert idea')
  await page.goBack()
  await expect(page.getByRole('list', { name: 'Emails' })).toBeVisible()
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBe(300)
})

test('the star answers to one tap, without opening the email', async ({ page, app }) => {
  await app.open('')
  const star = page.getByRole('button', { name: 'Star "Picnic on Sunday?"' })
  await expect(star).toHaveAttribute('aria-pressed', 'false')
  await star.click()
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(/\/mk-mail\/$/)
})

test('selecting emails turns the bar into the selection bar; Archive can be undone', async ({ page, app }) => {
  await app.open('')
  await page.getByRole('checkbox', { name: 'Select "Class reunion"' }).click()
  await page.getByRole('checkbox', { name: 'Select "Coast trip"' }).click()
  await expect(page.getByRole('heading', { name: '2 selected' })).toBeVisible()
  await expect(page).toHaveURL(/\/mk-mail\/$/)

  await page.getByRole('button', { name: 'Archive' }).click()
  const row = page.getByRole('list', { name: 'Emails' }).getByRole('link', { name: email('Coast trip') })
  await expect(row).toHaveCount(0)
  const message = snackbar(page, '2 conversations archived')
  await expect(message).toBeVisible()
  if (app.phone) {
    const [toast, nav] = [await box(message), await box(app.nav)]
    expect(toast.y + toast.height, 'the snackbar is above the bar').toBeLessThanOrEqual(nav.y)
  }
  await message.getByRole('button', { name: 'Undo' }).click()
  await expect(row).toBeVisible()
  await expect(message).toBeHidden()
})

test('Escape clears the selection', async ({ page, app }) => {
  await app.open('')
  // With the keyboard: Safari does not focus a checkbox when it is clicked.
  await page.getByRole('checkbox', { name: 'Select "Class reunion"' }).focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('heading', { name: '1 selected' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: '1 selected' })).toBeHidden()
  await expect(page.getByRole('checkbox', { name: 'Select "Class reunion"' })).not.toBeChecked()
})

test('"Undo" does not follow the user to another section', async ({ page, app }) => {
  await app.open('')
  await page.getByRole('checkbox', { name: 'Select "Class reunion"' }).click()
  await page.getByRole('button', { name: 'Archive' }).click()
  await expect(snackbar(page, 'Conversation archived')).toBeVisible()
  await app.nav.getByRole('link', { name: 'Groups' }).click()
  await expect(page).toHaveURL(/\/groups\/$/)
  await expect(snackbar(page, 'Conversation archived')).toBeHidden()
})

test('search finds an email by its text and opens it', async ({ page, app }) => {
  await app.open('')
  await page.getByRole('combobox', { name: 'Search emails' }).click()
  await page.keyboard.type('dessert')
  const option = page.getByRole('option', { name: /Dessert idea/ })
  await expect(option).toBeVisible()
  await option.click()
  await expect(page).toHaveURL(/\/inbox\/6\/$/)
  await expect(page.locator('#email-title')).toHaveText('Dessert idea')
})

test('the accounts sheet leads to Settings', async ({ page, app }) => {
  await app.open('')
  await page.getByRole('button', { name: 'Accounts' }).click()
  const sheet = page.getByRole('dialog', { name: 'Accounts' })
  await expect(sheet.getByRole('listitem')).toHaveCount(4)
  // The sheet opens partially: on a short phone Settings is below the edge until it is expanded.
  const expand = sheet.getByRole('button', { name: 'Expand' })
  if (await expand.isVisible()) await expand.click()
  await sheet.getByRole('link', { name: 'Settings' }).click()
  await expect(page).toHaveURL(/\/settings\/$/)
  await expect(sheet).toBeHidden()
})

test('archiving the open email moves on, and Undo brings it back', async ({ page, app }) => {
  await app.open('inbox/4/')
  await page.locator('#email-detail').getByRole('button', { name: 'More options' }).click()
  await page.getByRole('menuitem', { name: 'Archive' }).click()
  await expect(page).not.toHaveURL(/\/inbox\/4\/$/)
  await snackbar(page, 'Conversation archived').getByRole('button', { name: 'Undo' }).click()
  await expect(page).toHaveURL(/\/inbox\/4\/$/)
  await expect(page.locator('#email-title')).toHaveText('Coast trip')
})

test('the arrow keys move between rows and inside them, and the bar never covers the focused row', async ({ page, app }) => {
  await app.open('')
  const rows = page.getByRole('list', { name: 'Emails' }).locator(':scope > li')
  const last = (await rows.count()) - 1
  const link = (i: number) => rows.nth(i).getByRole('link')
  await link(0).focus()
  for (let i = 1; i <= last; i++) await page.keyboard.press('ArrowDown')
  await expect(link(last)).toBeFocused()
  for (let i = last - 1; i >= 0; i--) {
    await page.keyboard.press('ArrowUp')
    await expect(link(i)).toBeFocused()
    const bar = await box(page.locator('.inbox-bar'))
    expect((await box(rows.nth(i))).y, `row ${i}`).toBeGreaterThanOrEqual(bar.y + bar.height - 1)
  }
  await page.keyboard.press('ArrowRight')
  await expect(rows.nth(0).getByRole('button', { name: /^Star / })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(rows.nth(1).getByRole('button', { name: /^Star / })).toBeFocused()
})
