import { test as base, expect } from '@playwright/test'

import { PesticidesOcrHomePage } from '#page-objects/pesticides-ocr-home.page'
import { WhatWouldYouLikeToDoPage } from '#page-objects/pesticides-ocr-page2-wwyltd.page'
import { BusinessContactPage } from '#page-objects/pesticides-ocr-page3-business-contact.page'
import { VerifyEmailPage } from '#page-objects/pesticides-ocr-page4-verify-email.page'
import { PesticideOcrDashboardPage } from '#page-objects/pesticide-ocr-dashboard.page'
import { PesticideOcrDashboardSearchPage } from '#page-objects/pesticide-ocr-dashboard-page2-search.page'

/**
 * Page objects are exposed as fixtures so each test gets instances bound to its own `page`.
 * Register new page objects here and destructure them in the test signature.
 */
export const test = base.extend({
  /**
   * Attaches a full-page screenshot to the report every time any page (or a new tab/popup)
   * finishes loading, plus one of the final screen, so each screen in the journey is
   * visible whether the test passes or fails.
   *
   * Tracks at the `browser` level (not just the fixture's own `context`) because specs
   * open their own page/context directly via `browser.newPage()` in `test.beforeAll` to
   * share a single session across all tests in a `describe.serial` block — those pages
   * live in a different context to the one the `context` fixture would normally provide,
   * so they would otherwise never be screenshotted.
   */
  navigationScreenshots: [
    async ({ browser }, use, testInfo) => {
      const pending = []
      let count = 0

      const capture = async (page, label = new URL(page.url()).pathname) => {
        const name = `${String(++count).padStart(2, '0')} - ${label}`

        try {
          const body = await page.screenshot({ fullPage: true })
          await testInfo.attach(name, { body, contentType: 'image/png' })
        } catch {
          // The page was closed or navigated away before the screenshot completed
        }
      }

      const track = (page) => {
        page.on('load', () => pending.push(capture(page)))
      }

      const trackContext = (context) => {
        // Capture pages that already exist (e.g. opened earlier in a beforeAll)
        // immediately, as well as tracking future navigations/popups on them.
        context.pages().forEach((page) => {
          pending.push(capture(page))
          track(page)
        })
        context.on('page', track)
      }

      browser.contexts().forEach(trackContext)

      // Contexts/pages created after this fixture has set up (e.g. in a later
      // test's beforeAll, or via browser.newPage()) are picked up here too.
      const originalNewContext = browser.newContext.bind(browser)
      browser.newContext = async (...args) => {
        const context = await originalNewContext(...args)
        trackContext(context)
        return context
      }

      await use()

      browser.newContext = originalNewContext

      await Promise.all(pending)

      const lastContext = browser.contexts().at(-1)
      const lastPage = lastContext?.pages().at(-1)

      if (lastPage) {
        await capture(lastPage, `Final screen (${testInfo.status})`)
      }
    },
    { auto: true }
  ],

  pesticidesOcrHomePage: async ({ page }, use) => {
    await use(new PesticidesOcrHomePage(page))
  },

  whatWouldYouLikeToDoPage: async ({ page }, use) => {
    await use(new WhatWouldYouLikeToDoPage(page))
  },

  businessContactPage: async ({ page }, use) => {
    await use(new BusinessContactPage(page))
  },

  verifyEmailPage: async ({ page }, use) => {
    await use(new VerifyEmailPage(page))
  },

  pesticideOcrDashboardPage: async ({ page }, use) => {
    await use(new PesticideOcrDashboardPage(page))
  },

  pesticideOcrDashboardSearchPage: async ({ page }, use) => {
    await use(new PesticideOcrDashboardSearchPage(page))
  }
})

export { expect }
