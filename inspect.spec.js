import { test } from '@playwright/test'
import fs from 'node:fs'

test('inspect business contact page', async ({ page }) => {
  await page.goto('https://pesticides-ocr-frontend.dev.cdp-int.defra.cloud/')

  try {
    await page
      .getByRole('button', { name: 'Accept analytics cookies' })
      .click({ timeout: 3000 })
  } catch {
    // no cookie banner
  }

  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('radio', { name: 'Register for the first time' }).check()
  await page.getByRole('button', { name: 'Continue' }).click()

  await page.waitForLoadState('networkidle')

  const snapshot = await page.locator('body').innerHTML()
  fs.writeFileSync('inspect-output.html', snapshot)

  // console.log('URL after continue:', page.url())
})
