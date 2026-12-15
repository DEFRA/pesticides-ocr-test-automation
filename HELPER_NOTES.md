# Helper Notes

Internal notes on the conventions, patterns, and gotchas used in this test
automation project. Read this before adding new pages/specs.

## Project Structure

```
test/
  page-objects/   Page Object classes (one per journey screen)
  fixtures/       Playwright fixtures that instantiate page objects
  specs/          Test files (*.test.js)
  data/           JSON test data (contacts, etc.)
```

Import aliases are declared in `package.json` under `"imports"`:

- `#fixtures` → `./test/fixtures/index.js`
- `#page-objects/*` → `./test/page-objects/*.js`
- `#data/*` → `./test/data/*`

Use these aliases instead of relative paths (`../../page-objects/...`).

## Naming Conventions

- Page object files: `pesticides-ocr-pageN-short-name.page.js` (lowercase,
  hyphenated). `N` reflects the journey order (home has no number).
- Spec files: `pesticides-ocr-pageN-short-name.test.js`, mirroring the page
  object name.
- Class names: PascalCase, e.g. `BusinessContactPage`, `VerifyEmailPage`.
- Fixture names: camelCase matching the page, e.g. `businessContactPage`,
  `verifyEmailPage` (registered in `test/fixtures/index.js`).

## Page Object Pattern

- Every page object extends the base `Page` class
  (`test/page-objects/page.js`), which provides:
  - `open(path)` — navigates to `path` and auto-dismisses the cookie banner.
  - `acceptCookiesButton` getter / `dismissCookieBanner()`.
- Each page object exposes elements as **getters** returning Playwright
  locators (not raw elements), e.g.:

  ```js
  get continueButton() {
    return this.page.getByRole('button', { name: 'Continue' })
  }
  ```

- Add a JSDoc comment above the class and above each getter describing what
  it represents.
- Each page object implements its own `open()` override calling
  `super.open('/path')` for direct navigation to that step (handy for
  future standalone tests).

## Locator Strategy

- **Prefer accessible locators**: `getByRole`, `getByLabel`, `getByText` over
  CSS selectors/classes.
- Use `exact: true` (or scope by role) when a `name` string could partially
  match multiple elements — e.g. `getByRole('link', { name: 'Back' })`
  without `exact: true` can also match a "Back to feedback" style link
  (strict-mode violation).
- **Never guess locator text from GOV.UK Design System conventions.**
  Always verify the exact wording against the live rendered DOM. E.g. the
  button says `"Start"`, not `"Start now"`.

### Verifying locators against session-gated pages

`fetch_webpage` cannot render JS or maintain session state, so it won't work
for pages gated behind a multi-step journey (e.g. `/business-contact`,
`/verify-email`). Instead, use this throwaway technique:

1. Create a temporary `test/specs/inspect.test.js` that performs the real
   navigation via Playwright page objects/fixtures to reach the target page.
2. Dump the DOM: `await page.locator('body').innerHTML()` written to a file
   (e.g. `inspect-output.html`) via `console.log` or `fs.writeFileSync`.
3. Run it (`npm run test:headed -- inspect.test.js` or similar), then
   `read_file`/`grep_search` the dumped HTML to find exact text/roles/labels.
4. **Delete `inspect.test.js` and `inspect-output.html` immediately after**
   — these must never be committed or left lying around (they'll show up as
   an extra "test" in full suite runs otherwise).

## Test Structure (specs)

- Use `test.describe.serial(...)` with `test.beforeAll`/`test.afterAll` to
  open **one browser page per spec file** (via `browser.newPage()`) and
  reuse it across all tests in that file, rather than reopening the browser
  for every single test. Close the page in `afterAll`.
- Perform the full journey navigation (home → start → page2 → page3 → ...)
  inside `beforeAll` up to the page under test.
- For data-driven tests (e.g. multiple contacts), import JSON data with:

  ```js
  import contacts from '#data/PPP-Activities-Contacts.json' with { type: 'json' }
  ```

  and loop with `for (const contact of contacts) { test.describe.serial(...) }`
  — each data entry needs its **own full page session** if submitting the
  form navigates away from the page (sessions can't be reused across
  different data entries at the same step once navigation has occurred).

- Use `.scrollIntoViewIfNeeded()` before asserting on elements that may be
  below the fold.

## Fixtures (`test/fixtures/index.js`)

- Every page object should be registered here as a fixture so it can be
  destructured directly in `test(...)` signatures:

  ```js
  pesticidesOcrHomePage: async ({ page }, use) => {
    await use(new PesticidesOcrHomePage(page))
  },
  ```

- `navigationScreenshots` is an `auto: true` fixture that screenshots every
  page load plus the final screen and attaches them to the Allure/Playwright
  report — no action needed to use it, it runs for every test automatically.

## Running Tests

- `npm run test:chrome` — headless, system Chrome.
- `npm run test:headed` — headed, system Chrome (useful for visual
  debugging/demoing).
- `npm run test:debug` — Playwright inspector/debug mode.
- `npm run test:ui` — Playwright UI mode.
- Browsers other than system Chrome (chromium/firefox/webkit) may fail to
  install in sandboxed/offline environments — stick to `--project=chrome`
  if `npx playwright install` times out.

## Common Pitfalls Encountered

| Issue                                                        | Fix                                                         |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| Cookie banner blocks clicks                                  | Auto-dismissed in base `Page.open()`                        |
| `getByRole('link', { name: 'Back' })` strict-mode violation  | Add `exact: true`                                           |
| Button text assumed as "Start now"                           | Verify actual text — it's "Start"                           |
| Stray `inspect.test.js` left in `test/specs`                 | Always delete temp inspect files/html after use             |
| Reusing one page session across data-driven form submissions | Open a new page per data entry when the form navigates away |

## Git Branching

- Feature work for the registration journey has been done on branches like
  `OCR-Home-page` and `OCR-Page2-to-VerifyEmail`. Confirm current branch
  (`git branch --show-current`) before committing/pushing, and keep `main`
  in sync with `origin/main` (avoid accidental commits directly to local
  `main`).
