import type { Page } from '@playwright/test'

import { box, expect, snackbar, test } from './app'

const dialog = (page: Page) => page.getByRole('dialog', { name: /New message|Draft|Reply/ })

test.beforeEach(async ({ page, app }) => {
  await app.open('')
  await page.getByRole('button', { name: 'Compose' }).click()
  await expect(dialog(page)).toBeVisible()
})

test('compose fills a phone, and starts at the recipient', async ({ page, app, viewport }) => {
  await expect(page.getByRole('textbox', { name: 'To' })).toBeFocused()
  const b = await box(dialog(page))
  if (app.phone) expect([b.x, b.y, b.width, b.height].map(Math.round)).toEqual([0, 0, viewport!.width, viewport!.height])
  else expect(b.width).toBeLessThan(viewport!.width)
})

test('a message needs a recipient', async ({ page }) => {
  await dialog(page).getByRole('button', { name: 'Send', exact: true }).click()
  await expect(dialog(page)).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'To' })).toHaveAttribute('aria-invalid', 'true')
  await page.getByRole('textbox', { name: 'To' }).fill('paz.l@example.com')
  await dialog(page).getByRole('button', { name: 'Send', exact: true }).click()
  await expect(snackbar(page, 'Message sent')).toBeVisible()
  await expect(dialog(page)).toBeHidden()
})

test('closing with text saves a draft, which opens again', async ({ page }) => {
  await page.getByRole('textbox', { name: 'Subject' }).fill('Tent pegs')
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
  await expect(snackbar(page, 'Draft saved')).toBeVisible()
  await page.getByRole('button', { name: 'Tent pegs' }).click()
  await expect(page.getByRole('textbox', { name: 'Subject' })).toHaveValue('Tent pegs')
})

test('Discard can be undone', async ({ page }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Never mind')
  await dialog(page).getByRole('button', { name: 'More options' }).click()
  await page.getByRole('menuitem', { name: 'Discard' }).click()
  await expect(dialog(page)).toBeHidden()
  await snackbar(page, 'Draft discarded').getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue('Never mind')
})

test('Schedule send sets the time', async ({ page }) => {
  await page.getByRole('textbox', { name: 'To' }).fill('paz.l@example.com')
  await page.getByRole('button', { name: 'Schedule send' }).click()
  const picker = page.getByRole('dialog', { name: 'Schedule send' })
  // The wheel's columns are adjustable by keyboard, as a screen reader does it.
  await picker.getByRole('spinbutton').first().focus()
  await page.keyboard.press('ArrowUp')
  await picker.getByRole('button', { name: 'OK' }).click()
  await expect(picker).toBeHidden()
  await expect(dialog(page).getByText('Send at 9:00 AM')).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Schedule', exact: true }).click()
  await expect(snackbar(page, 'Message scheduled for 9:00 AM')).toBeVisible()
})
