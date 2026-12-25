import type { Page } from '@playwright/test'

import { box, expect, snackbar, test } from './app'

const create = async (page: Page, item: string) => {
  await page.getByRole('button', { name: 'Create' }).click()
  await page.getByRole('menuitem', { name: item }).click()
}

test('joining moves the group to Joined, and Undo takes it back', async ({ page, app }) => {
  await app.open('groups/')
  await page.getByRole('button', { name: 'Discover' }).click()
  const list = page.getByRole('list', { name: 'Groups to discover' })
  const before = await list.getByRole('listitem').count()
  await list.getByRole('button', { name: /^Join/ }).first().click()
  const message = snackbar(page, /^Joined/)
  await expect(message).toBeVisible()
  await expect(list.getByRole('button', { name: /^Join/ })).toHaveCount(before - 1)
  await message.getByRole('button', { name: 'Undo' }).click()
  await expect(list.getByRole('button', { name: /^Join/ })).toHaveCount(before)
})

test('the last group stays above the floating button', async ({ page, app }) => {
  test.skip(!app.phone, 'with the rail the button is in it')
  await app.open('groups/')
  const last = page.getByRole('list', { name: 'Your groups' }).getByRole('listitem').last()
  await page.locator('.mk-pane').first().evaluate((e) => e.scrollTo(0, e.scrollHeight))
  const fab = page.getByRole('button', { name: 'Create' })
  await expect.poll(async () => { const b = await box(last); return b.y + b.height - (await box(fab)).y }).toBeLessThanOrEqual(0)
})

test('New event needs a title and a date, and takes the date from the calendar', async ({ page, app }) => {
  await app.open('groups/')
  await create(page, 'New event')
  const dialog = page.getByRole('dialog', { name: 'New event' })
  await dialog.getByRole('button', { name: 'Create' }).click()
  const title = dialog.getByRole('textbox', { name: 'Title' })
  await expect(title).toHaveAttribute('aria-invalid', 'true')
  await title.fill('Trail day')

  await dialog.getByRole('button', { name: /calendar|date/i }).click()
  await page.getByRole('button', { name: /next month/i }).click()
  await page.getByRole('gridcell', { name: /\b15\b/ }).first().click()
  await page.getByRole('button', { name: 'OK' }).click()
  await expect(dialog, 'the calendar closes, the form stays').toBeVisible()
  await expect(title).toHaveValue('Trail day')
  await dialog.getByRole('button', { name: 'Create' }).click()
  await expect(snackbar(page, /"Trail day" added to .* on .* 15/)).toBeVisible()
})

test('Invite people is a side sheet that Escape closes', async ({ page, app }) => {
  await app.open('groups/')
  await create(page, 'Invite people')
  const sheet = page.getByRole('dialog', { name: 'Invite people' })
  await expect(sheet.getByRole('button', { name: 'Send invites' })).toBeDisabled()
  await sheet.getByRole('checkbox').first().check()
  await sheet.getByRole('button', { name: 'Send invites' }).click()
  await expect(snackbar(page, /^1 invitation to /)).toBeVisible()
  await create(page, 'Invite people')
  await expect(sheet).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
})

test('the details are next to the posts, or one tap away on a phone', async ({ page, app }) => {
  await app.open('groups/book-club/')
  const details = page.getByRole('heading', { name: 'About this group' })
  const button = page.getByRole('link', { name: 'Group details' })
  await expect(details).toBeVisible({ visible: !app.phone })
  await expect(button).toBeVisible({ visible: app.phone })
  if (!app.phone) return
  await button.click()
  await expect(page).toHaveURL(/\/about\/$/)
  await expect(details).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible()
  await expect(details).toBeHidden()
})

test('the menu of a member has a submenu', async ({ page, app }) => {
  await app.open('groups/book-club/about/')
  await page.getByRole('button', { name: /^Options for/ }).first().click()
  await page.getByRole('menuitem', { name: 'Mute' }).click()
  await page.getByRole('menuitem', { name: 'For 8 hours' }).click()
  await expect(snackbar(page, /muted for 8 hours/)).toBeVisible()
})

test('leaving a group asks first', async ({ page, app }) => {
  await app.open('groups/book-club/about/')
  await page.getByRole('button', { name: 'Leave group' }).click()
  const alert = page.getByRole('alertdialog')
  await page.keyboard.press('Escape')
  await expect(alert).toBeHidden()
  await page.getByRole('button', { name: 'Leave group' }).click()
  await alert.getByRole('button', { name: 'Leave' }).click()
  await expect(page.getByRole('button', { name: 'Join group' })).toBeVisible()
})

// Whether the page downloaded temporalito: only its file names this calendar.
function watchPolyfill(page: Page) {
  const found: Promise<boolean>[] = []
  page.on('response', (r) => {
    if (r.url().endsWith('.js')) found.push(r.text().then((t) => t.includes('islamic-umalqura'), () => false))
  })
  return async () => (await Promise.all(found)).includes(true)
}

test.describe('without Temporal (Safari before 27.3)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      delete (globalThis as { Temporal?: unknown }).Temporal
    })
  })

  test('the calendar of New event loads it and picks a date', async ({ page, app }) => {
    const downloaded = watchPolyfill(page)
    await app.open('groups/')
    expect(await page.evaluate(() => 'Temporal' in globalThis)).toBe(false)
    expect(await downloaded()).toBe(false)
    await create(page, 'New event')
    const dialog = page.getByRole('dialog', { name: 'New event' })
    await dialog.getByRole('textbox', { name: 'Title' }).fill('Trail day')
    await dialog.getByRole('button', { name: /calendar/i }).click()
    await expect.poll(downloaded).toBe(true)
    await page.locator('.mk-date-picker-day:not([aria-disabled="true"]):not(:disabled)').last().click()
    await page.getByRole('button', { name: 'OK' }).click()
    await expect(dialog.getByRole('textbox', { name: 'Date' })).toHaveValue(/^\d+\/\d+\/\d{4}$/)
    await expect(dialog.getByRole('textbox', { name: 'Title' })).toHaveValue('Trail day')
    await dialog.getByRole('button', { name: 'Create' }).click()
    await expect(snackbar(page, /"Trail day" added to/)).toBeVisible()
  })

  test('if it cannot load, the date is typed', async ({ page, app }) => {
    await app.open('groups/')
    // Fails like a lost connection, but without the browser's own console error.
    await page.evaluate(() => {
      const append = Node.prototype.appendChild
      Node.prototype.appendChild = function <T extends Node>(this: Node, node: T): T {
        if (!(node instanceof HTMLScriptElement)) return append.call(this, node) as T
        queueMicrotask(() => node.dispatchEvent(new Event('error')))
        return node
      }
    })
    await create(page, 'New event')
    const dialog = page.getByRole('dialog', { name: 'New event' })
    await dialog.getByRole('textbox', { name: 'Title' }).fill('Trail day')
    await dialog.getByRole('button', { name: /calendar/i }).click()
    await expect(snackbar(page, /calendar could not load/)).toBeVisible()
    await dialog.getByRole('textbox', { name: 'Date' }).fill(`12/31/${new Date().getFullYear() + 1}`)
    await dialog.getByRole('button', { name: 'Create' }).click()
    await expect(snackbar(page, /"Trail day" added to .* on .* 31/)).toBeVisible()
  })
})

test('with native Temporal, the polyfill is not downloaded', async ({ page, app }) => {
  const downloaded = watchPolyfill(page)
  await app.open('groups/')
  await page.evaluate(() => {
    ;(globalThis as { nativeTemporal?: unknown }).nativeTemporal = Temporal
  })
  await create(page, 'New event')
  await page.getByRole('button', { name: /calendar/i }).click()
  await expect(page.locator('.mk-date-picker-day').first()).toBeVisible()
  expect(await page.evaluate(() => (globalThis as { nativeTemporal?: unknown }).nativeTemporal === Temporal)).toBe(true)
  expect(await downloaded()).toBe(false)
})
