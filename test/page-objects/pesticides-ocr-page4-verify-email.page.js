import { Page } from '#page-objects/page'

/**
 * Page object for the "Check your email" page (page 4 of the registration
 * journey), shown after submitting business contact details.
 */
class VerifyEmailPage extends Page {
  /** The main "Check your email" page heading. */
  get pageHeading() {
    return this.page.getByRole('heading', {
      name: 'Check your email',
      level: 1
    })
  }

  /** Navigates directly to this page via the "/verify-email" path. */
  open() {
    return super.open('/verify-email')
  }
}

export { VerifyEmailPage }
