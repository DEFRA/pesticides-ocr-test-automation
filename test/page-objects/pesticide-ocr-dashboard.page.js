import { Page } from '#page-objects/page'
import { config } from '#config'
import { logger } from '#logger'

/**
 * Page object for the dashboard page
 * (https://pesticides-ocr-frontend.dev.cdp-int.defra.cloud/dashboard),
 * used to verify the unauthenticated "Sign in" header/link and trigger
 * SSO sign in.
 */
class PesticideOcrDashboardPage extends Page {
  /** The "Sign in" header shown when the user is not authenticated. */
  get signInHeader() {
    return this.page.getByRole('heading', { name: 'Sign in', level: 1 })
  }

  /** The "Sign in" button used to start the SSO sign in flow. */
  get signInButton() {
    return this.page.getByRole('button', { name: 'Sign in', exact: true })
  }

  /** The Microsoft login "Email, phone, or Skype" input on the SSO sign in page. */
  get microsoftUsernameInput() {
    return this.page.locator('#i0116')
  }

  /** The Microsoft login "Next" button, submitted after entering the username. */
  get microsoftNextButton() {
    return this.page.locator('#idSIButton9')
  }

  /** The Microsoft login "Password" input on the SSO sign in page. */
  get microsoftPasswordInput() {
    return this.page.locator('#i0118')
  }

  /** The Microsoft login "Sign in" button, submitted after entering the password. */
  get microsoftSignInButton() {
    return this.page.locator('#idSIButton9')
  }

  /** The "Stay signed in?" prompt heading shown after a successful Microsoft sign in. */
  get staySignedInHeading() {
    return this.page.getByRole('heading', { name: 'Stay signed in?' })
  }

  /** The "Yes" button on the Microsoft "Stay signed in?" prompt. */
  get staySignedInYesButton() {
    return this.page.locator('#idSIButton9[value="Yes"]')
  }

  /** The "OCR Register dashboard" heading shown after a successful SSO sign in. */
  get dashboardHeading() {
    return this.page.getByRole('heading', { name: 'OCR Register dashboard' })
  }

  /** The "Search the register" link on the dashboard, pointing to "/search". */
  get dashboardSearchTheRegister() {
    return this.page
      .getByRole('main')
      .getByRole('link', { name: 'Search the register', exact: true })
  }

  /** Clicks "Search the register" and waits for the "/search" page to load. */
  async clickSearchTheRegister() {
    await this.dashboardSearchTheRegister.click()
    await this.page.waitForURL(/\/search/)
    logger.info('Navigated to Search the register page')
  }

  /**
   * Performs the full SSO sign in flow:
   * 1. Clicks "Sign in" on the dashboard page, redirecting to Microsoft login.
   * 2. Enters the username/password read from the centralised config
   *    (`#config`, backed by `SSO_USERNAME` / `SSO_PASSWORD` environment
   *    variables) — credentials are never hardcoded or committed to git.
   * 3. Confirms the "Stay signed in?" prompt by clicking "Yes".
   * 4. Lands back on the dashboard page showing the
   *    "OCR Register dashboard" heading.
   */
  async signIn() {
    const username = config.get('ssoUsername')
    logger.info('SSO username fetched from config')

    const password = config.get('ssoPassword')
    logger.info('SSO password fetched from config')

    if (!username || !password) {
      logger.error('SSO_USERNAME and/or SSO_PASSWORD are missing')
      throw new Error(
        'SSO_USERNAME and SSO_PASSWORD must be set as environment variables'
      )
    }

    await this.signInButton.click()

    // Clicking "Sign in" redirects across domains to Microsoft's identity
    // platform (login.microsoftonline.com). In the CDP pipeline this traffic
    // goes through a squid proxy (HTTP_PROXY), which can add real latency
    // that isn't present locally, so wait generously for the redirect to
    // land and the page to settle before looking for the username field.
    await this.page.waitForURL(/login\.microsoftonline\.com/, {
      timeout: 30000
    })
    await this.page.waitForLoadState('domcontentloaded')

    await this.microsoftUsernameInput.waitFor({
      state: 'visible',
      timeout: 30000
    })
    await this.microsoftUsernameInput.fill(username)
    logger.info('SSO username entered on Microsoft login page')
    await this.microsoftNextButton.click()

    // The "Enter password" heading confirms Microsoft's Knockout-bound
    // password field has fully rendered/initialised before we interact with
    // it — filling too early can silently leave the field empty.
    await this.page.getByRole('heading', { name: 'Enter password' }).waitFor({
      state: 'visible',
      timeout: 30000
    })
    await this.microsoftPasswordInput.waitFor({
      state: 'visible',
      timeout: 30000
    })
    await this.microsoftPasswordInput.fill(password)

    // Guard against the fill silently not registering with the page's JS
    // framework (observed intermittently) by retrying once if the field
    // still reads empty.
    if (!(await this.microsoftPasswordInput.inputValue())) {
      await this.microsoftPasswordInput.pressSequentially(password)
    }
    logger.info('SSO password entered on Microsoft login page')
    await this.microsoftSignInButton.click()

    await this.staySignedInHeading.waitFor({
      state: 'visible',
      timeout: 30000
    })
    await this.staySignedInYesButton.click()
    logger.info('SSO sign in flow completed')
  }

  /** Navigates directly to this page via the "/dashboard" path. */
  open() {
    return super.open('/dashboard')
  }
}

export { PesticideOcrDashboardPage }
