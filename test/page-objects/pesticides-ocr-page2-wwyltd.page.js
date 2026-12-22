import { Page } from '#page-objects/page'

/**
 * Page object for the "What would you like to do?" page (page 2 of the
 * registration journey), where the user chooses to either register for
 * the first time or update an existing registration.
 */
class WhatWouldYouLikeToDoPage extends Page {
  /** The "Back" link at the top of the page, returning to the previous step. */
  get backLink() {
    return this.page.getByRole('link', { name: 'Back', exact: true })
  }

  /** The main "What would you like to do?" page heading. */
  get pageHeading() {
    return this.page.getByRole('heading', {
      name: 'What would you like to do?',
      level: 1
    })
  }

  /** Radio button for choosing to register for the first time. */
  get registerForFirstTimeOption() {
    return this.page.getByRole('radio', { name: 'Register for the first time' })
  }

  /** Radio button for choosing to update an existing registration. */
  get updateExistingRegistrationOption() {
    return this.page.getByRole('radio', {
      name: 'Update an existing registration'
    })
  }

  /** Button to continue to the next step after making a selection. */
  get continueButton() {
    return this.page.getByRole('button', { name: 'Continue' })
  }

  /**
   * Clicks "Continue" and waits for the navigation to the next step
   * (the "/business-contact" page) to complete. Waiting explicitly here
   * avoids flakiness on slower environments, where the redirect after
   * submitting can take longer than the default assertion timeout.
   */
  async clickContinue() {
    await Promise.all([
      this.page.waitForURL(/\/business-contact/, { timeout: 30000 }),
      this.continueButton.click()
    ])
  }

  /** Navigates directly to this page via the "/start" path. */
  open() {
    return super.open('/start')
  }
}

export { WhatWouldYouLikeToDoPage }
