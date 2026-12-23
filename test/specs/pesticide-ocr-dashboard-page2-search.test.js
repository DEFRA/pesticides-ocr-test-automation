import { test, expect } from '#fixtures'
import { PesticideOcrDashboardPage } from '#page-objects/pesticide-ocr-dashboard.page'
import { PesticideOcrDashboardSearchPage } from '#page-objects/pesticide-ocr-dashboard-page2-search.page'

/**
 * Returns a representative partial substring of a column value, used to
 * drive partial/wildcard search assertions without hardcoding live data,
 * e.g. "ZZ Test Dup H" -> "ZZ Test".
 * @param {string} value
 * @param {number} [length]
 */
function partialOf(value, length = 5) {
  const trimmed = value.trim()
  return trimmed.slice(0, Math.min(length, trimmed.length))
}

/**
 * Verifies the "Search the register" page (page 2 of the dashboard journey),
 * including "advanced" search behaviour (partial/wildcard search terms).
 * The page is protected, so the user first signs in via SSO on the dashboard
 * and then follows the "Search the register" link.
 *
 * All tests in this file share a single browser page/session (one sign-in),
 * opened once in `beforeAll` and closed once in `afterAll`, since they
 * build on each other sequentially (`describe.serial`).
 */
test.describe.serial('Dashboard - Search the register page', () => {
  /** @type {PesticideOcrDashboardPage} */
  let pesticideOcrDashboardPage

  /** @type {PesticideOcrDashboardSearchPage} */
  let pesticideOcrDashboardSearchPage

  /** A sample row's data, fetched from a "PPP" search, used to derive partial search terms for the advanced search tests. */
  let sampleRow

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

  /** Closes the shared page once all tests in this file have run. */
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

  /**
   * Fetches a sample row of live data (from the "PPP" search already
   * performed above) to drive the partial/wildcard search assertions below.
   * Test data is read live rather than hardcoded, since the register's
   * contents are dynamic and shared across environments/testers.
   */
  test('Should fetch a sample row of live data for the advanced search tests', async () => {
    await pesticideOcrDashboardSearchPage.search('PPP')
    const rows = await pesticideOcrDashboardSearchPage.getRowsData()

    expect(rows.length).toBeGreaterThan(0)
    ;[sampleRow] = rows
  })

  /** Verifies a partial "Reference" search returns the matching row. */
  test('Should find the matching row when searching by a partial reference', async () => {
    const partial = partialOf(sampleRow.reference)

    await pesticideOcrDashboardSearchPage.search(partial)
    const rows = await pesticideOcrDashboardSearchPage.getRowsData()

    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      expect(row.reference.toLowerCase()).toContain(partial.toLowerCase())
    }
    expect(rows.some((row) => row.reference === sampleRow.reference)).toBe(true)
  })

  /**
   * KNOWN LIMITATION: the search field is documented (see the search hint,
   * "Search for a reference, such as PPP-1A2-B3C") and currently behaves as
   * reference-only - searching by a partial business name returns zero
   * results rather than matching rows. This test is marked as an expected
   * failure to document that gap; flip to a normal `test(...)` once/if
   * business name search is implemented.
   */
  test.fail(
    'Should find the matching row when searching by a partial business name',
    async () => {
      const partial = partialOf(sampleRow.businessName)

      await pesticideOcrDashboardSearchPage.search(partial)
      const rows = await pesticideOcrDashboardSearchPage.getRowsData()

      expect(rows.length).toBeGreaterThan(0)
      for (const row of rows) {
        expect(row.businessName.toLowerCase()).toContain(partial.toLowerCase())
      }
      expect(rows.some((row) => row.reference === sampleRow.reference)).toBe(
        true
      )
    }
  )

  /**
   * KNOWN LIMITATION: see the note above `Should find the matching row when
   * searching by a partial business name` - the search field is
   * reference-only, so a partial "Contact" search also returns zero
   * results.
   */
  test.fail(
    'Should find the matching row when searching by a partial contact',
    async () => {
      const partial = partialOf(sampleRow.contact)

      await pesticideOcrDashboardSearchPage.search(partial)
      const rows = await pesticideOcrDashboardSearchPage.getRowsData()

      expect(rows.length).toBeGreaterThan(0)
      for (const row of rows) {
        expect(row.contact.toLowerCase()).toContain(partial.toLowerCase())
      }
      expect(rows.some((row) => row.reference === sampleRow.reference)).toBe(
        true
      )
    }
  )

  /**
   * KNOWN LIMITATION: see the note above `Should find the matching row when
   * searching by a partial business name` - the search field is
   * reference-only, so a partial "Postcode" search also returns zero
   * results.
   */
  test.fail(
    'Should find the matching row when searching by a partial postcode',
    async () => {
      const partial = partialOf(sampleRow.postcode)

      await pesticideOcrDashboardSearchPage.search(partial)
      const rows = await pesticideOcrDashboardSearchPage.getRowsData()

      expect(rows.length).toBeGreaterThan(0)
      for (const row of rows) {
        expect(row.postcode.toLowerCase()).toContain(partial.toLowerCase())
      }
      expect(rows.some((row) => row.reference === sampleRow.reference)).toBe(
        true
      )
    }
  )

  /**
   * Verifies a wildcard ("*") search on a partial reference still returns
   * relevant rows (i.e. the wildcard is treated as "match anything after
   * this point", not a literal character). Uses the reference column since
   * that's the field search is documented to support (see the known
   * business name/contact/postcode limitation notes above).
   */
  test('Should find relevant rows when using a wildcard ("*") search on a partial reference', async () => {
    const partial = partialOf(sampleRow.reference)

    await pesticideOcrDashboardSearchPage.search(`${partial}*`)
    const rows = await pesticideOcrDashboardSearchPage.getRowsData()

    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      expect(row.reference.toLowerCase()).toContain(partial.toLowerCase())
    }
    expect(rows.some((row) => row.reference === sampleRow.reference)).toBe(true)
  })
})
