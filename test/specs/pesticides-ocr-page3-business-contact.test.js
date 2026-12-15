import { test, expect } from '#fixtures'
import contacts from '#data/PPP-Activities-Contacts.json' with { type: 'json' }
import { PesticidesOcrHomePage } from '#page-objects/pesticides-ocr-home.page'
import { WhatWouldYouLikeToDoPage } from '#page-objects/pesticides-ocr-page2-wwyltd.page'
import { BusinessContactPage } from '#page-objects/pesticides-ocr-page3-business-contact.page'

/**
 * For each contact in the test data, runs a full journey (home → start →
 * register for first time → business contact) in its own single-page
 * session, then verifies the business contact page content and that
 * submitting the form navigates to the verify email page.
 */
for (const contact of contacts) {
  test.describe.serial(`Business contact page - ${contact.contactName}`, () => {
    /** @type {BusinessContactPage} */
    let businessContactPage

    /**
     * Opens a single browser page and navigates through the home and
     * "what would you like to do" steps up to the business contact page,
     * reusing this one page/session for every test in this describe block.
     */
    test.beforeAll(async ({ browser }) => {
      const page = await browser.newPage()
      const pesticidesOcrHomePage = new PesticidesOcrHomePage(page)
      const whatWouldYouLikeToDoPage = new WhatWouldYouLikeToDoPage(page)
      businessContactPage = new BusinessContactPage(page)

      await pesticidesOcrHomePage.open()
      await pesticidesOcrHomePage.startButton.click()

      await whatWouldYouLikeToDoPage.registerForFirstTimeOption.check()
      await whatWouldYouLikeToDoPage.continueButton.click()
    })

    /** Closes the shared page once all tests in this describe block have run. */
    test.afterAll(async () => {
      await businessContactPage.page.close()
    })

    /** Verifies the heading, all input fields, the note and the continue button are visible. */
    test('Should display heading, fields, note and continue button', async () => {
      await expect(businessContactPage.pageHeading).toBeVisible()
      await expect(businessContactPage.contactNameInput).toBeVisible()
      await expect(businessContactPage.jobTitleInput).toBeVisible()
      await expect(businessContactPage.telephoneNumberInput).toBeVisible()
      await expect(businessContactPage.emailAddressInput).toBeVisible()
      await expect(businessContactPage.updateContactDetailsNote).toBeVisible()
      await expect(businessContactPage.continueButton).toBeVisible()
    })

    /** Fills in the contact form with the current contact's data and confirms navigation to the verify email page. */
    test('Should fill in contact details and navigate to the verify email page', async () => {
      await businessContactPage.contactNameInput.fill(contact.contactName)
      await businessContactPage.jobTitleInput.fill(contact.jobTitle)
      await businessContactPage.telephoneNumberInput.fill(
        contact.telephoneNumber
      )
      await businessContactPage.emailAddressInput.fill(contact.emailAddress)

      await businessContactPage.continueButton.click()

      await expect(businessContactPage.page).toHaveURL(/\/verify-email$/)
    })
  })
}
