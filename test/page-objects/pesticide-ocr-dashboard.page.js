import { Page } from '#page-objects/page'
import { config } from '#config'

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
    return this.page.getByLabel(/Enter your email, phone, or Skype/i)
  }

  /** The Microsoft login "Next" button, submitted after entering the username. */
  get microsoftNextButton() {
    return this.page.getByRole('button', { name: 'Next' })
  }

  /** The Microsoft login "Password" input on the SSO sign in page. */
  get microsoftPasswordInput() {
    return this.page.getByLabel(/Enter the password/i)
  }

  /** The Microsoft login "Sign in" button, submitted after entering the password. */
  get microsoftSignInButton() {
    return this.page.getByRole('button', { name: 'Sign in' })
  }

  /** The "Yes" button on the Microsoft "Stay signed in?" prompt. */
  get staySignedInYesButton() {
    return this.page.getByRole('button', { name: 'Yes' })
  }

  /** The "OCR Register dashboard" heading shown after a successful SSO sign in. */
  get dashboardHeading() {
    return this.page.getByRole('heading', { name: 'OCR Register dashboard' })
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
    const password = config.get('ssoPassword')

    if (!username || !password) {
      throw new Error(
        'SSO_USERNAME and SSO_PASSWORD must be set as environment variables'
      )
    }

    await this.signInButton.click()

    await this.microsoftUsernameInput.fill(username)
    await this.microsoftNextButton.click()

    await this.microsoftPasswordInput.fill(password)
    await this.microsoftSignInButton.click()

    await this.staySignedInYesButton.click()
  }

  /** Navigates directly to this page via the "/dashboard" path. */
  open() {
    return super.open('/dashboard')
  }
}

export { PesticideOcrDashboardPage }
