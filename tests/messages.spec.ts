import type { Page } from '@playwright/test'

import { expect, snackbar, test } from './app'

const composer = (page: Page) => page.getByRole('textbox', { name: /^Message / })
/** The bubble with this text (the name of its menu repeats it). */
const bubble = (page: Page, text: string) => page.getByRole('log').locator('.bubble').filter({ hasText: text })
/** How far the conversation is from its end, in px. */
const fromEnd = (page: Page) => page.locator('.chat-pane').evaluate((e) => Math.round(e.scrollHeight - e.scrollTop - e.clientHeight))

test('a conversation opens at its last message and is read', async ({ page, app }) => {
  await app.open('messages/')
  const item = page.getByRole('list', { name: 'Conversations' }).getByRole('listitem').filter({ hasText: 'Yuki' })
  await expect(item).toContainText('1')
  await item.getByRole('link').click()
  await expect(page).toHaveURL(/\/messages\/yuki\/$/)
  await expect(bubble(page, 'Both. Always both.')).toBeInViewport()
  await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1)
  if (app.phone) await page.getByRole('link', { name: 'Back to conversations' }).click()
  await expect(item).toBeVisible()
  await expect(item.locator('.chat-badge')).toHaveCount(0)
})

test('the bar leaves a conversation on a phone and is back in the list', async ({ page, app }) => {
  await app.open('messages/yuki/')
  await expect(app.nav).toBeVisible({ visible: !app.phone })
  if (!app.phone) return
  await page.getByRole('link', { name: 'Back to conversations' }).click()
  await expect(app.nav).toBeVisible()
})

test('Enter sends with a keyboard and adds a line with a touch screen', async ({ page, app }) => {
  await app.open('messages/yuki/')
  await composer(page).click()
  await page.keyboard.type('First')
  await page.keyboard.press('Enter')
  const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches)
  expect(touch).toBe(test.info().project.name !== 'desktop')
  if (touch) {
    await page.keyboard.type('Second')
    await expect(composer(page)).toHaveValue('First\nSecond')
    await page.getByRole('button', { name: 'Send', exact: true }).click()
  }
  await expect(composer(page)).toHaveValue('')
  await expect(bubble(page, 'First')).toBeInViewport()
})

test('the field grows to five lines, then scrolls', async ({ page, app }) => {
  await app.open('messages/yuki/')
  const height = () => composer(page).evaluate((e) => e.clientHeight)
  const one = await height()
  await composer(page).fill('1\n2\n3\n4\n5')
  await expect.poll(height).toBeGreaterThan(one)
  const five = await height()
  await composer(page).fill('1\n2\n3\n4\n5\n6\n7\n8')
  expect(await height()).toBe(five)
  expect(await composer(page).evaluate((e) => e.scrollHeight - e.clientHeight)).toBeGreaterThan(0)
})

test('the last message stays in view when the field grows or the keyboard takes room', async ({ page, app, viewport }) => {
  await app.open('messages/yuki/')
  // Newer engines keep the end in view by themselves (scroll anchoring); the Safari of many iPhones does not.
  await page.addStyleTag({ content: '* { overflow-anchor: none !important }' })
  await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1)
  await composer(page).fill('1\n2\n3\n4\n5')
  await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1)
  await page.setViewportSize({ width: viewport!.width, height: 420 })
  await expect.poll(() => fromEnd(page)).toBeLessThanOrEqual(1)
  // Someone reading above is not moved.
  await page.locator('.chat-pane').evaluate((e) => e.scrollTo(0, 0))
  await composer(page).fill('')
  await page.waitForTimeout(300)
  expect(await page.locator('.chat-pane').evaluate((e) => e.scrollTop)).toBe(0)
})

test('a message that arrives is announced once and followed', async ({ page, app }) => {
  await app.open('messages/ilan/')
  await expect(page.getByText('Ilan is typing…')).toBeVisible()
  await expect(bubble(page, 'Found it! It even has the straps.')).toBeInViewport({ timeout: 8000 })
  await expect(page.getByRole('status').filter({ hasText: 'Ilan: Found it! It even has the straps.' })).toHaveCount(1)
})

test('a message that arrives does not move someone reading above', async ({ page, app, viewport }) => {
  await page.setViewportSize({ width: viewport!.width, height: 420 })
  await app.open('messages/ilan/')
  await page.locator('.chat-pane').evaluate((e) => e.scrollTo(0, 0))
  const more = page.getByRole('button', { name: 'New messages' })
  await expect(more).toBeVisible({ timeout: 8000 })
  expect(await page.locator('.chat-pane').evaluate((e) => e.scrollTop)).toBe(0)
  await more.click()
  await expect(bubble(page, 'Found it! It even has the straps.')).toBeInViewport()
  await expect(more).toBeHidden()
})

test('a suggested reply is sent, and the suggestions leave', async ({ page, app }) => {
  await app.open('messages/coast-crew/')
  await page.getByRole('button', { name: 'On it!' }).click()
  await expect(bubble(page, 'On it!')).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Hot springs again?' })).toHaveCount(0)
})

test('the menu of a message forwards and deletes, with Undo', async ({ page, app }) => {
  await app.open('messages/yuki/')
  const options = page.getByRole('button', { name: 'Options for "Both. Always both."' })
  await options.click()
  await page.getByRole('menuitem', { name: 'Forward to' }).click()
  await page.getByRole('menuitem', { name: 'Paz Lindqvist' }).click()
  await expect(snackbar(page, 'Forwarded to Paz Lindqvist')).toBeVisible()

  await options.click()
  await page.getByRole('menuitem', { name: 'Delete' }).click()
  // "Delete" is over the snackbar on a phone: a mouse left there pauses "Forwarded…", and the next one waits.
  await page.mouse.move(0, 0)
  await expect(bubble(page, 'Both. Always both.')).toHaveCount(0)
  await snackbar(page, 'Message deleted').getByRole('button', { name: 'Undo' }).click()
  await expect(bubble(page, 'Both. Always both.')).toBeVisible()
})

test('the other ways to send', async ({ page, app }) => {
  await app.open('messages/yuki/')
  await composer(page).fill('Shh')
  await page.getByRole('button', { name: 'More send options' }).click()
  await page.getByRole('menuitem', { name: 'Send without notification' }).click()
  await expect(snackbar(page, 'Sent without notification')).toBeVisible()
  await expect(bubble(page, 'Shh')).toBeVisible()

  await composer(page).fill('Later')
  await page.getByRole('button', { name: 'More send options' }).click()
  await page.getByRole('menuitem', { name: 'Schedule send…' }).click()
  await page.getByRole('dialog', { name: 'Schedule send' }).getByRole('button', { name: 'OK' }).click()
  await expect(snackbar(page, 'Message scheduled for 8:00 AM')).toBeVisible()
  await expect(composer(page)).toHaveValue('')
})
