import { Page } from '#page-objects/page'

/**
 * Page object for the "Search the register" page (page 2 of the dashboard
 * journey, https://pesticides-ocr-frontend.dev.cdp-int.defra.cloud/search),
 * reached from the "Search the register" link on the OCR Register dashboard.
 * Case officers search for a registered operator by reference.
 */
class PesticideOcrDashboardSearchPage extends Page {
  /** The main "Search the register" page heading (an h1 wrapping the search label). */
  get pageHeading() {
    return this.page.getByRole('heading', {
      name: 'Search the register',
      level: 1
    })
  }

  /** The hint text under the heading, e.g. "Search for a reference, such as PPP-1A2-B3C ...". */
  get searchHint() {
    return this.page.locator('#search-hint')
  }

  /** The search text input, labelled "Search the register". */
  get searchInput() {
    return this.page.getByLabel('Search the register')
  }

  /** The "Search" button that submits the search form. */
  get searchButton() {
    return this.page.getByRole('button', { name: 'Search', exact: true })
  }

  /** The results summary heading, e.g. "36 results". */
  get resultsSummary() {
    return this.page.getByRole('heading', { name: /^\d+ results?$/ })
  }

  /** The results table listing matching registered operators. */
  get resultsTable() {
    return this.page.locator('table.govuk-table')
  }

  /** The visually-hidden caption summarising the results table (GOV.UK pattern). */
  get resultsTableCaption() {
    return this.resultsTable.locator('caption.govuk-table__caption')
  }

  /** The column header cells of the results table, in order. */
  get resultsTableColumnHeaders() {
    return this.resultsTable.locator(
      'thead.govuk-table__head th.govuk-table__header'
    )
  }

  /** The data rows of the results table (excludes the header row). */
  get resultsTableRows() {
    return this.resultsTable.locator(
      'tbody.govuk-table__body tr.govuk-table__row'
    )
  }

  /** The "Registered" column cells (5th column) for every row on the current page. */
  get resultsTableRegisteredCells() {
    return this.resultsTableRows.locator('td.govuk-table__cell:nth-child(5)')
  }

  /** The "Reference" column cells (1st column). Rendered as `<th scope="row">`, not `<td>`, unlike the other columns. */
  get resultsTableReferenceCells() {
    return this.resultsTableRows.locator('th.govuk-table__header')
  }

  /** The "Business name" column cells (2nd column) for every row on the current page. */
  get resultsTableBusinessNameCells() {
    return this.resultsTableRows.locator('td.govuk-table__cell:nth-child(2)')
  }

  /** The "Contact" column cells (3rd column) for every row on the current page. */
  get resultsTableContactCells() {
    return this.resultsTableRows.locator('td.govuk-table__cell:nth-child(3)')
  }

  /** The "Postcode" column cells (4th column) for every row on the current page. */
  get resultsTablePostcodeCells() {
    return this.resultsTableRows.locator('td.govuk-table__cell:nth-child(4)')
  }

  /**
   * Reads every row of the results table on the current page into plain
   * objects keyed by column name, e.g.
   * `{ reference, businessName, contact, postcode, registered }`.
   * @returns {Promise<{reference: string, businessName: string, contact: string, postcode: string, registered: string}[]>}
   */
  async getRowsData() {
    const [references, businessNames, contacts, postcodes, registered] =
      await Promise.all([
        this.resultsTableReferenceCells.allInnerTexts(),
        this.resultsTableBusinessNameCells.allInnerTexts(),
        this.resultsTableContactCells.allInnerTexts(),
        this.resultsTablePostcodeCells.allInnerTexts(),
        this.resultsTableRegisteredCells.allInnerTexts()
      ])

    return references.map((reference, index) => ({
      reference: reference.trim(),
      businessName: businessNames[index]?.trim(),
      contact: contacts[index]?.trim(),
      postcode: postcodes[index]?.trim(),
      registered: registered[index]?.trim()
    }))
  }

  /**
   * Reads the "Registered" column date text for every row on the current
   * page, e.g. "25 November 2026", and parses them into `Date` objects in
   * row order (top to bottom).
   * @returns {Promise<Date[]>}
   */
  async getRegisteredDates() {
    const texts = await this.resultsTableRegisteredCells.allInnerTexts()
    return texts.map((text) => new Date(text.trim()))
  }

  /** The pagination navigation shown below the results table (GOV.UK Design System pagination). */
  get pagination() {
    return this.page.getByRole('navigation', { name: 'Pagination' })
  }

  /** The non-ellipsis page items (list items) within the pagination navigation. */
  get paginationItems() {
    return this.pagination.locator(
      'li.govuk-pagination__item:not(.govuk-pagination__item--ellipses)'
    )
  }

  /** The page number links within the pagination navigation (excludes "Next"/"Previous"). */
  get paginationPageLinks() {
    return this.pagination.locator(
      'li.govuk-pagination__item:not(.govuk-pagination__item--ellipses) a.govuk-pagination__link'
    )
  }

  /** The currently active page item, e.g. the highlighted "1". */
  get paginationCurrentPageItem() {
    return this.pagination.locator('li.govuk-pagination__item--current')
  }

  /** The link for the currently active page (has `aria-current="page"`). */
  get paginationCurrentPageLink() {
    return this.pagination.locator(
      'a.govuk-pagination__link[aria-current="page"]'
    )
  }

  /** The "Next" link within the pagination navigation. */
  get paginationNextLink() {
    return this.pagination.locator(
      '.govuk-pagination__next a.govuk-pagination__link'
    )
  }

  /** The "Previous" link within the pagination navigation. */
  get paginationPreviousLink() {
    return this.pagination.locator(
      '.govuk-pagination__prev a.govuk-pagination__link'
    )
  }

  /**
   * Returns the page number link with the given `aria-label="Page N"`,
   * matching the real markup (e.g. `aria-label="Page 2"`, `href="/search?search=ppp&page=2"`).
   * @param {number} pageNumber
   */
  paginationPageLink(pageNumber) {
    return this.pagination.locator(
      `a.govuk-pagination__link[aria-label="Page ${pageNumber}"]`
    )
  }

  /**
   * Clicks the page number link for the given page, e.g. `goToPage(2)`.
   * @param {number} pageNumber
   */
  async goToPage(pageNumber) {
    await this.paginationPageLink(pageNumber).click()
  }

  /**
   * Reads the current page number from the active pagination link's
   * `aria-label="Page N"` attribute.
   * @returns {Promise<number>}
   */
  async getCurrentPageNumber() {
    const ariaLabel =
      await this.paginationCurrentPageLink.getAttribute('aria-label')
    const match = ariaLabel?.match(/\d+/)
    return match ? Number(match[0]) : 1
  }

  /**
   * Enters a reference into the search input and submits the form, then
   * waits for the results page to finish navigating/rendering (the form
   * submits as a GET, reloading the page with `?search=...` and the results
   * summary heading). This makes the helper deterministic on slower CI
   * environments, where the next assertion could otherwise race ahead of
   * the page actually updating.
   *
   * Also waits for the results table's rows to actually be present (not
   * just the summary heading), since the table can be populated slightly
   * after the heading renders (e.g. client-side hydration) - without this,
   * callers that read row data immediately after `search()` can
   * intermittently see zero rows.
   * @param {string} reference - e.g. "PPP-1A2-B3C"
   */
  async search(reference) {
    await this.searchInput.fill(reference)
    await Promise.all([
      this.page.waitForURL(/\/search(\/.*)?\?search=/, { timeout: 30000 }),
      this.searchButton.click()
    ])
    await this.page.waitForLoadState('domcontentloaded')
    await this.resultsSummary.waitFor({ state: 'visible', timeout: 30000 })

    // Only wait (briefly) for rows if the summary indicates there are any -
    // a genuine zero-result search never renders a <table>, so waiting the
    // full 30s for it here would make every "no matches" search needlessly
    // slow. `getRowsData()` correctly returns `[]` in that case regardless.
    const totalResults = await this.getResultsCount()
    if (totalResults > 0) {
      await this.resultsTableRows
        .first()
        .waitFor({ state: 'visible', timeout: 10000 })
    }
  }

  /**
   * Reads the total number of results from the results summary heading,
   * e.g. "36 results" -> 36.
   * @returns {Promise<number>}
   */
  async getResultsCount() {
    const text = await this.resultsSummary.innerText()
    const match = text.match(/\d+/)
    return match ? Number(match[0]) : 0
  }

  /** Navigates directly to this page via the "/search" path. */
  open() {
    return super.open('/search')
  }
}

export { PesticideOcrDashboardSearchPage }
