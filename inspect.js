import { chromium } from 'playwright'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  await page.goto('https://pesticides-ocr-frontend.dev.cdp-int.defra.cloud/')
  console.log(
    'subHeading1:',
    await page.locator("h2[class='govuk-heading-s']").allTextContents()
  )
  console.log(
    'subHeading:',
    await page.locator("h2[class='govuk-heading-m']").allTextContents()
  )
  await browser.close()
})()
