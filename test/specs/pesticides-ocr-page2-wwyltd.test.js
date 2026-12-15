import { test, expect } from '#fixtures'
import { PesticidesOcrHomePage } from '#page-objects/pesticides-ocr-home.page'
import { WhatWouldYouLikeToDoPage } from '#page-objects/pesticides-ocr-page2-wwyltd.page'

test.describe.serial('What would you like to do page', () => {
  /** @type {PesticidesOcrHomePage} */
  let pesticidesOcrHomePage
  /** @type {WhatWouldYouLikeToDoPage} */
  let whatWouldYouLikeToDoPage

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    pesticidesOcrHomePage = new PesticidesOcrHomePage(page)
    whatWouldYouLikeToDoPage = new WhatWouldYouLikeToDoPage(page)

    await pesticidesOcrHomePage.open()
    await pesticidesOcrHomePage.startButton.click()
  })

  test.afterAll(async () => {
    await whatWouldYouLikeToDoPage.page.close()
  })

  test('Should display the heading and back link', async () => {
    await expect(whatWouldYouLikeToDoPage.backLink).toBeVisible()

    await expect(whatWouldYouLikeToDoPage.pageHeading).toHaveText(
      'What would you like to do?'
    )
  })

  test('Should display both registration option radio buttons', async () => {
    await expect(
      whatWouldYouLikeToDoPage.registerForFirstTimeOption
    ).toBeVisible()
    await expect(
      whatWouldYouLikeToDoPage.updateExistingRegistrationOption
    ).toBeVisible()
  })

  test('Should display the continue button', async () => {
    await expect(whatWouldYouLikeToDoPage.continueButton).toBeVisible()
  })

  test('Should navigate to the business contact page after choosing register for the first time and continuing', async () => {
    await whatWouldYouLikeToDoPage.registerForFirstTimeOption.check()
    await whatWouldYouLikeToDoPage.continueButton.click()

    await expect(whatWouldYouLikeToDoPage.page).toHaveURL(/\/business-contact$/)
  })
})
