import type { Page } from '@playwright/test'

import { expect, snackbar, test } from './app'

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test('the stored theme is there before React, on any page', async ({ page, app }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await app.open('settings/')
  const light = await background(page)
  await page.getByRole('radio', { name: 'Dark' }).check()
  await expect.poll(() => background(page)).not.toBe(light)
  const dark = await background(page)

  // Without the app's scripts only the inline one in <head> runs: what the first paint has.
  await page.route('**/*.js', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }))
  await page.goto('inbox/4/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await background(page)).toBe(dark)
})

test('the system theme is followed without a reload', async ({ page, app }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await app.open('settings/')
  const light = await background(page)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(() => background(page)).not.toBe(light)
})

test('palette and contrast change the whole app', async ({ page, app }) => {
  await app.open('settings/')
  await page.getByRole('combobox', { name: 'Color palette' }).click()
  await page.getByRole('option', { name: 'Green' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'green')
  await page.locator('.settings-group').getByText('High', { exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
})

test('the text size reaches the emails', async ({ page, app }) => {
  await app.open('settings/')
  await page.getByRole('slider', { name: 'Message text size' }).focus()
  await page.keyboard.press('End')
  await app.open('inbox/4/')
  await expect(page.locator('.thread-item-body').first()).toHaveCSS('font-size', '24px')
})

test('the switches answer to their whole row, and "mentions only" depends on Direct messages', async ({ page, app }) => {
  await app.open('settings/')
  const mentions = page.getByRole('switch', { name: /mentions only/ })
  await expect(mentions).toBeEnabled()
  await page.getByRole('listitem').filter({ hasText: 'Direct messages' }).click({ position: { x: 40, y: 20 } })
  await expect(page.getByRole('switch', { name: 'Direct messages' })).not.toBeChecked()
  await expect(mentions).toBeDisabled()
})

test('quiet hours that start and end together, and no account to notify, are errors', async ({ page, app }) => {
  await app.open('settings/')
  await page.getByRole('button', { name: 'Until' }).click()
  const picker = page.getByRole('dialog', { name: 'Quiet hours end' })
  await picker.getByRole('button', { name: 'Switch to text input mode' }).click()
  await page.getByRole('dialog').getByRole('spinbutton', { name: 'Hour' }).fill('10')
  await page.getByRole('dialog').getByRole('radio', { name: 'PM' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'OK' }).click()
  await expect(page.getByText('Start and end must be different')).toBeVisible()

  const accounts = page.getByRole('group', { name: 'Accounts that notify' })
  await accounts.getByRole('checkbox', { name: 'marisol@example.com' }).uncheck()
  await expect(accounts.getByText('Choose at least one account, or turn notifications off.')).toBeVisible()
})

test('clearing the cache and signing out tell what happened', async ({ page, app }) => {
  await app.open('settings/')
  await page.getByRole('button', { name: 'Clear cache' }).click()
  await expect(page.getByRole('progressbar', { name: 'Clearing the cache' })).toBeVisible()
  await expect(snackbar(page, 'Cache cleared, 400 MB freed')).toBeVisible()
  await expect(page.getByText('2.8 GB of 15 GB used')).toBeVisible()

  await page.getByRole('button', { name: 'Sign out' }).click()
  const alert = page.getByRole('alertdialog', { name: 'Sign out?' })
  await expect(alert).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(alert).toBeHidden()
})

test('with storage blocked the settings still work for the visit', async ({ page, app }) => {
  await page.addInitScript(() => {
    const blocked = () => { throw new DOMException('blocked', 'SecurityError') }
    Storage.prototype.getItem = blocked
    Storage.prototype.setItem = blocked
  })
  await app.open('settings/')
  await page.getByRole('radio', { name: 'Dark' }).check()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('no field makes iOS zoom in: their text is 16 px or more', async ({ page, app }) => {
  test.skip(!app.phone, 'phones only')
  const small = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('input:not([type=checkbox], [type=radio], [type=range], [type=hidden]), textarea')]
        .filter((e) => e.checkVisibility() && parseFloat(getComputedStyle(e).fontSize) < 16)
        .map((e) => e.outerHTML.slice(0, 120)),
    )
  await app.open('messages/yuki/')
  expect(await small()).toEqual([])
  await app.open('')
  expect(await small()).toEqual([])
  await page.getByRole('button', { name: 'Compose' }).click()
  await expect(page.getByRole('textbox', { name: 'To' })).toBeVisible()
  expect(await small()).toEqual([])
})
