import { test, expect } from '#fixtures'
import { PesticideOcrDashboardPage } from '#page-objects/pesticide-ocr-dashboard.page'

/**
 * Verifies the dashboard page shows the unauthenticated "Sign in" header
 * link and "Sign in" button.
 */
test.describe.serial('Dashboard page', () => {
  /** @type {PesticideOcrDashboardPage} */
  let pesticideOcrDashboardPage

  /** Opens a single browser page and navigates to the dashboard page. */
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    pesticideOcrDashboardPage = new PesticideOcrDashboardPage(page)

    await pesticideOcrDashboardPage.open()
  })

  /** Closes the shared page once all tests in this describe block have run. */
  test.afterAll(async () => {
    await pesticideOcrDashboardPage.page.close()
  })

  /** Verifies the "Sign in" header link is visible. */
  test('Should display the Sign in header', async () => {
    await expect(pesticideOcrDashboardPage.signInHeader).toBeVisible()
  })

  /** Verifies the "Sign in" button is visible. */
  test('Should display the Sign in button', async () => {
    await expect(pesticideOcrDashboardPage.signInButton).toBeVisible()
  })

  /**
   * Signs in via Microsoft SSO using credentials from environment variables
   * (`SSO_USERNAME` / `SSO_PASSWORD`), confirms the "Stay signed in?"
   * prompt, and verifies the "OCR Register dashboard" heading is displayed.
   */
  test('Should sign in via SSO and display the OCR Register dashboard heading', async () => {
    await pesticideOcrDashboardPage.signIn()

    await expect(pesticideOcrDashboardPage.dashboardHeading).toBeVisible()
  })

  /** Verifies the "Search the register" link is visible and points to "/search". */
  test('Should display the Search the register link', async () => {
    await expect(
      pesticideOcrDashboardPage.dashboardSearchTheRegister
    ).toBeVisible()
    await expect(
      pesticideOcrDashboardPage.dashboardSearchTheRegister
    ).toHaveAttribute('href', /^\/search(\/.*)?$/)
  })

  /** Clicks "Search the register" and verifies the "/search" page is opened. */
  test('Should navigate to the search page when Search the register is clicked', async () => {
    await pesticideOcrDashboardPage.clickSearchTheRegister()

    await expect(pesticideOcrDashboardPage.page).toHaveURL(/\/search/)
  })
})
