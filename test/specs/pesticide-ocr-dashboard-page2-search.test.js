import { test, expect } from '#fixtures'
import { PesticideOcrDashboardPage } from '#page-objects/pesticide-ocr-dashboard.page'
import { PesticideOcrDashboardSearchPage } from '#page-objects/pesticide-ocr-dashboard-page2-search.page'

/**
 * Verifies the "Search the register" page (page 2 of the dashboard journey).
 * The page is protected, so the user first signs in via SSO on the dashboard
 * and then follows the "Search the register" link.
 */
test.describe.serial('Dashboard - Search the register page', () => {
  /** @type {PesticideOcrDashboardPage} */
  let pesticideOcrDashboardPage

  /** @type {PesticideOcrDashboardSearchPage} */
  let pesticideOcrDashboardSearchPage

  /** Opens a single browser page, signs in and navigates to the search page. */
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    pesticideOcrDashboardPage = new PesticideOcrDashboardPage(page)
    pesticideOcrDashboardSearchPage = new PesticideOcrDashboardSearchPage(page)

    await pesticideOcrDashboardPage.open()
    await pesticideOcrDashboardPage.signIn()
    await pesticideOcrDashboardPage.dashboardHeading.waitFor({
      state: 'visible',
      timeout: 30000
    })
    await pesticideOcrDashboardPage.clickSearchTheRegister()
  })

  /** Closes the shared page once all tests in this describe block have run. */
  test.afterAll(async () => {
    await pesticideOcrDashboardSearchPage.page.close()
  })

  /** Verifies the browser is on the "/search" page. */
  test('Should be on the search page', async () => {
    await expect(pesticideOcrDashboardSearchPage.page).toHaveURL(/\/search/)
  })

  /** Verifies the "Search the register" heading is visible. */
  test('Should display the Search the register heading', async () => {
    await expect(pesticideOcrDashboardSearchPage.pageHeading).toBeVisible()
  })

  /** Verifies the search hint text is visible. */
  test('Should display the search hint', async () => {
    await expect(pesticideOcrDashboardSearchPage.searchHint).toBeVisible()
    await expect(pesticideOcrDashboardSearchPage.searchHint).toContainText(
      'Search for a reference, such as PPP-1A2-B3C'
    )
  })

  /** Verifies the search input is visible and editable. */
  test('Should display the search input', async () => {
    await expect(pesticideOcrDashboardSearchPage.searchInput).toBeVisible()
    await expect(pesticideOcrDashboardSearchPage.searchInput).toBeEditable()
  })

  /** Verifies the "Search" button is visible. */
  test('Should display the Search button', async () => {
    await expect(pesticideOcrDashboardSearchPage.searchButton).toBeVisible()
  })

  /** Fills in "PPP" as the search reference and submits the search. */
  test('Should search the register using "PPP" as the reference', async () => {
    await pesticideOcrDashboardSearchPage.search('PPP')

    await expect(pesticideOcrDashboardSearchPage.searchInput).toHaveValue('PPP')
  })

  /** Verifies the results summary heading shows a numeric result count. */
  test('Should display a results count summary', async () => {
    await expect(pesticideOcrDashboardSearchPage.resultsSummary).toBeVisible()
    await expect(pesticideOcrDashboardSearchPage.resultsSummary).toHaveText(
      /^\d+ results?$/
    )
  })

  /** Verifies the results table has exactly the 5 expected columns, in order. */
  test('Should display a results table with the expected 5 columns', async () => {
    await expect(pesticideOcrDashboardSearchPage.resultsTable).toBeVisible()

    await expect(
      pesticideOcrDashboardSearchPage.resultsTableColumnHeaders
    ).toHaveText([
      'Reference',
      'Business name',
      'Contact',
      'Postcode',
      'Registered'
    ])
  })

  /** Verifies the results table shows at most 10 rows per page. */
  test('Should display a maximum of 10 results per page', async () => {
    const rowCount =
      await pesticideOcrDashboardSearchPage.resultsTableRows.count()

    expect(rowCount).toBeGreaterThan(0)
    expect(rowCount).toBeLessThanOrEqual(10)
  })

  /**
   * Verifies rows on page 1 are ordered by the "Registered" date, most
   * recently registered first (descending).
   */
  test('Should display the most recently registered results first on page 1', async () => {
    const registeredDates =
      await pesticideOcrDashboardSearchPage.getRegisteredDates()

    const sortedDescending = [...registeredDates].sort((a, b) => b - a)

    expect(registeredDates.map((date) => date.getTime())).toEqual(
      sortedDescending.map((date) => date.getTime())
    )
  })

  /**
   * Verifies pagination is shown when there are more results than fit on a
   * single page (i.e. more than 10). Skipped when the "PPP" search returns
   * 10 or fewer results, since pagination would not be rendered.
   */
  test('Should display pagination when there are more than 10 results', async () => {
    const totalResults = await pesticideOcrDashboardSearchPage.getResultsCount()
    test.skip(totalResults <= 10, 'Not enough results to require pagination')

    await pesticideOcrDashboardSearchPage.pagination.scrollIntoViewIfNeeded()
    await expect(pesticideOcrDashboardSearchPage.pagination).toBeVisible()
    await expect(
      pesticideOcrDashboardSearchPage.paginationPageLinks
    ).not.toHaveCount(0)
    await expect(
      pesticideOcrDashboardSearchPage.paginationNextLink
    ).toBeVisible()
  })

  /**
   * Verifies pagination is hidden when there are 10 or fewer results.
   * Skipped when the "PPP" search returns more than 10 results, since
   * pagination would be expected in that case.
   */
  test('Should not display pagination when there are 10 or fewer results', async () => {
    const totalResults = await pesticideOcrDashboardSearchPage.getResultsCount()
    test.skip(totalResults > 10, 'More than 10 results; pagination expected')

    await expect(pesticideOcrDashboardSearchPage.pagination).toHaveCount(0)
  })
})
