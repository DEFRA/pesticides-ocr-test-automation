import { Page } from '#page-objects/page'

/**
 * Page object for the "Business contact" page (page 3 of the registration
 * journey), where the user provides contact details for their PPP
 * activities.
 */
class BusinessContactPage extends Page {
  /** The "Back" link at the top of the page, returning to the previous step. */
  get backLink() {
    return this.page.getByRole('link', { name: 'Back', exact: true })
  }

  /** The main "Who should we contact about your PPP activities?" page heading. */
  get pageHeading() {
    return this.page.getByRole('heading', {
      name: 'Who should we contact about your PPP activities?',
      level: 1
    })
  }

  /** Text input for the contact's full name. */
  get contactNameInput() {
    return this.page.getByLabel('Contact name')
  }

  /** Text input for the contact's job title or role (optional). */
  get jobTitleInput() {
    return this.page.getByLabel('Job title or role (optional)')
  }

  /** Text input for the contact's telephone number. */
  get telephoneNumberInput() {
    return this.page.getByLabel('Telephone number')
  }

  /** Text input for the contact's email address. */
  get emailAddressInput() {
    return this.page.getByLabel('Email address')
  }

  /** Note text advising that contact details must be kept up to date. */
  get updateContactDetailsNote() {
    return this.page.getByText(
      'If these contact details change in the future they must be updated'
    )
  }

  /** Button to continue to the next step after entering contact details. */
  get continueButton() {
    return this.page.getByRole('button', { name: 'Continue' })
  }

  /**
   * Clicks "Continue" and waits for the navigation to the next step
   * (the "/verify-email" page) to complete. Waiting explicitly here avoids
   * flakiness on slower environments, where the server-side redirect after
   * submitting the form can take longer than the default assertion timeout.
   */
  async clickContinue() {
    await Promise.all([
      this.page.waitForURL(/\/verify-email/, { timeout: 30000 }),
      this.continueButton.click()
    ])
  }

  /** Navigates directly to this page via the "/business-contact" path. */
  open() {
    return super.open('/business-contact')
  }
}

export { BusinessContactPage }
