class Page {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page
  }

  get pageHeading() {
    return this.page.locator('h1.govuk-heading-xl')
  }

  get acceptCookiesButton() {
    return this.page.getByRole('button', { name: 'Accept analytics cookies' })
  }

  async dismissCookieBanner() {
    try {
      await this.acceptCookiesButton.click({ timeout: 3000 })
    } catch {
      // Cookie banner not present or already dismissed
    }
  }

  async open(path) {
    await this.page.goto(path)
    await this.dismissCookieBanner()
  }
}

export { Page }
