# Module 17 Assignment — Playwright & GitHub Copilot Assignment

**Course:** Ostad SQA (Software Quality Assurance)
**Student:** Afrin Akter Achol — GitHub: [@achol358](https://github.com/achol358)
**Target application:** https://www.saucedemo.com/
**Deadline:** Saturday, 26 December 2026, 11:59 PM

Data-driven login tests for SauceDemo built with **Playwright (TypeScript)**,
following the **Page Object Model (POM)**, with all test data kept in a
separate **JSON** file.

## Project structure

```
module17-saucedemo-playwright/
├── data/
│   └── login-data.json        # Test data (separate JSON file)
├── docs/
│   ├── test-results.png       # Screenshot of the test run results
│   └── test-output.txt        # Raw terminal output of the test run
├── pages/
│   ├── LoginPage.ts           # Page Object: login page
│   └── InventoryPage.ts       # Page Object: Products page after login
├── tests/
│   └── login.spec.ts          # Data-driven login tests (loops over JSON)
├── playwright.config.ts       # baseURL, HTML reporter, screenshot on failure
├── package.json
└── README.md
```

## Setup

Requirements: Node.js 18+ and npm.

```bash
npm install
npx playwright install chromium
```

## How to run

```bash
# Run all tests (headless)
npx playwright test
# or
npm test

# Run with a visible browser
npm run test:headed

# Open the HTML report after a run
npm run report
```

## Test cases

Test data is in [`data/login-data.json`](data/login-data.json). Each JSON
case becomes one Playwright test automatically — adding a case to the JSON
adds a test with no code change.

| ID | Scenario | Username | Password | Expected result |
|----|----------|----------|----------|-----------------|
| TC-LOGIN-01 | Successful login with valid credentials | `standard_user` | `secret_sauce` | Redirected to `/inventory.html`, "Products" title, 6 products listed |
| TC-LOGIN-02 | Unsuccessful login, invalid username & password | `wrong_user` | `wrong_password` | Error: "Epic sadface: Username and password do not match any user in this service" |
| TC-LOGIN-03 | Unsuccessful login, locked out user | `locked_out_user` | `secret_sauce` | Error: "Epic sadface: Sorry, this user has been locked out." |
| TC-LOGIN-04 | Unsuccessful login, empty username & password | *(empty)* | *(empty)* | Error: "Epic sadface: Username is required" |
| TC-LOGIN-05 | Unsuccessful login, empty password | `standard_user` | *(empty)* | Error: "Epic sadface: Password is required" |
| TC-LOGIN-06 | Unsuccessful login, valid username, wrong password | `standard_user` | `wrong_password` | Error: "Epic sadface: Username and password do not match any user in this service" |

> These are the public demo credentials published on the SauceDemo login
> page itself — not real secrets.

### Design choices

- **Page Object Model:** selectors and page actions live in `pages/`;
  tests only describe behaviour, so a UI change is fixed in one place.
- **Reliable locators:** stable `data-test` attributes (e.g.
  `[data-test="username"]`) instead of brittle CSS classes or XPath.
- **Web-first assertions:** `expect(locator).toBeVisible()`,
  `toContainText()`, `toHaveURL()`, `toHaveCount()` — Playwright
  auto-waits/retries these, so no hard-coded sleeps are needed.
- **Screenshot on failure** and an **HTML report** are configured in
  `playwright.config.ts`.

## Test results

All 6 tests pass against the live https://www.saucedemo.com/ site
(Chromium). See [`docs/test-results.png`](docs/test-results.png) for a
screenshot of the run and [`docs/test-output.txt`](docs/test-output.txt)
for the raw terminal output.

![Test results](docs/test-results.png)

## Issue found & fixed in AI-generated code

While reviewing an AI-generated draft of the Page Object, I found a locator
bug that made every test time out waiting for the username field.

**The issue:** The draft used Playwright's `getByTestId()`. By default,
`getByTestId()` looks for the **`data-testid`** attribute — but SauceDemo
marks its elements with **`data-test`** (no "id"). So
`page.getByTestId('username')` searches for `[data-testid="username"]`,
which does not exist on the page, and the test fails with a timeout even
though the username field is clearly visible. The code *looks* correct and
idiomatic, which is exactly why it is easy to miss in review.

**Original (incorrect) snippet:**

```ts
export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.usernameInput = page.getByTestId('username');       // ❌ looks for data-testid
    this.passwordInput = page.getByTestId('password');       // ❌ SauceDemo uses data-test
    this.loginButton   = page.getByTestId('login-button');   // ❌ never matches → timeout
  }
}
```

**Corrected snippet (as used in `pages/LoginPage.ts`):**

```ts
export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    // ✅ SauceDemo uses `data-test`, so target that attribute directly.
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton   = page.locator('[data-test="login-button"]');
  }
}
```

**Alternative fix:** keep `getByTestId()` and tell Playwright which
attribute to use in `playwright.config.ts`:

```ts
use: {
  testIdAttribute: 'data-test',
}
```

**Lesson:** AI-generated code can be syntactically perfect and still fail
because of a wrong assumption about the target application. Always check
the real DOM (e.g. with Playwright's codegen / locator picker or browser
DevTools) and run the tests before trusting generated locators.

> Note: the draft above was AI-generated and then reviewed, corrected and
> verified by running the full suite against the live site. I am not
> claiming a specific AI tool was used beyond that review process.
