import { test, expect } from '#fixtures'
import { PesticidesOcrHomePage } from '#page-objects/pesticides-ocr-home.page'

test.describe.serial('Pesticides OCR home page', () => {
  /** @type {PesticidesOcrHomePage} */
  let pesticidesOcrHomePage

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    pesticidesOcrHomePage = new PesticidesOcrHomePage(page)
    await pesticidesOcrHomePage.open()
  })

  test.afterAll(async () => {
    await pesticidesOcrHomePage.page.close()
  })

  test('Should display the register heading', async () => {
    await expect(pesticidesOcrHomePage.homeHeading).toHaveText(
      'Register work involving pesticides'
    )
  })

  test('Should display sub heading 1', async () => {
    await pesticidesOcrHomePage.subHeading1.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.subHeading1).toHaveText(
      'Who must register'
    )
  })

  test('Should display sub heading', async () => {
    await pesticidesOcrHomePage.subHeading.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.subHeading).toHaveText(
      'Before you start'
    )
  })

  test('Should display the guidance link', async () => {
    await pesticidesOcrHomePage.guidanceLink.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.guidanceLink).toBeVisible()
  })

  test('Should display the need help heading', async () => {
    await pesticidesOcrHomePage.needHelpHeading.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.needHelpHeading).toHaveText(
      'Need help?'
    )
  })

  test('Should display the helpline email link', async () => {
    await pesticidesOcrHomePage.helplineEmailLink.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.helplineEmailLink).toHaveAttribute(
      'href',
      'mailto:defra.helpline@defra.gov.uk?subject=OCR-PPP%20registration%20enquiry'
    )
  })

  test('Should display the helpline call text', async () => {
    await pesticidesOcrHomePage.helplineCallText.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.helplineCallText).toBeVisible()
  })

  test('Should display the call charges link', async () => {
    await pesticidesOcrHomePage.callChargesLink.scrollIntoViewIfNeeded()

    await expect(pesticidesOcrHomePage.callChargesLink).toHaveAttribute(
      'href',
      'https://www.gov.uk/call-charges'
    )
  })

  test('Should display the complaints procedure link', async () => {
    await pesticidesOcrHomePage.complaintsProcedureLink.scrollIntoViewIfNeeded()

    await expect(
      pesticidesOcrHomePage.complaintsProcedureLink
    ).toHaveAttribute(
      'href',
      'https://www.gov.uk/government/organisations/department-for-environment-food-rural-affairs/about/complaints-procedure'
    )
  })
})
