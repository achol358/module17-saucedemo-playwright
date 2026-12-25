import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the SauceDemo login page (https://www.saucedemo.com/).
 *
 * Reliable locators: SauceDemo exposes stable `data-test` attributes, so we
 * use Playwright's getByTestId() instead of brittle CSS classes / XPath.
 * (Playwright's default testIdAttribute is `data-testid`, so we pass the
 * full attribute selector via locator('[data-test="..."]') — see README
 * "Issue found & fixed in AI-generated code" for why.)
 */
export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    this.errorCloseButton = page.locator('[data-test="error-button"]');
  }

  /** Open the login page (baseURL is configured in playwright.config.ts). */
  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.loginButton).toBeVisible();
  }

  /** Fill the login form and submit it. */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Assert the error banner is visible and contains the expected text. */
  async expectError(expectedText: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expectedText);
  }

  /** Assert we are still on the login page (login did not succeed). */
  async expectStillOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/saucedemo\.com\/?$/);
    await expect(this.loginButton).toBeVisible();
  }
}
