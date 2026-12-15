import { test, expect } from '#fixtures'
import contacts from '#data/PPP-Activities-Contacts.json' with { type: 'json' }
import { PesticidesOcrHomePage } from '#page-objects/pesticides-ocr-home.page'
import { WhatWouldYouLikeToDoPage } from '#page-objects/pesticides-ocr-page2-wwyltd.page'
import { BusinessContactPage } from '#page-objects/pesticides-ocr-page3-business-contact.page'
import { VerifyEmailPage } from '#page-objects/pesticides-ocr-page4-verify-email.page'

const [contact] = contacts

test.describe.serial('Verify email page', () => {
  /** @type {VerifyEmailPage} */
  let verifyEmailPage

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    const pesticidesOcrHomePage = new PesticidesOcrHomePage(page)
    const whatWouldYouLikeToDoPage = new WhatWouldYouLikeToDoPage(page)
    const businessContactPage = new BusinessContactPage(page)
    verifyEmailPage = new VerifyEmailPage(page)

    await pesticidesOcrHomePage.open()
    await pesticidesOcrHomePage.startButton.click()

    await whatWouldYouLikeToDoPage.registerForFirstTimeOption.check()
    await whatWouldYouLikeToDoPage.continueButton.click()

    await businessContactPage.contactNameInput.fill(contact.contactName)
    await businessContactPage.jobTitleInput.fill(contact.jobTitle)
    await businessContactPage.telephoneNumberInput.fill(contact.telephoneNumber)
    await businessContactPage.emailAddressInput.fill(contact.emailAddress)
    await businessContactPage.continueButton.click()
  })

  test.afterAll(async () => {
    await verifyEmailPage.page.close()
  })

  test('Should display the heading', async () => {
    await expect(verifyEmailPage.pageHeading).toHaveText('Check your email')
  })
})
