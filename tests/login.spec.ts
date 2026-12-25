import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import loginData from '../data/login-data.json';

/**
 * Module 17 Assignment — Data-driven login tests for https://www.saucedemo.com/
 *
 * Test data lives in data/login-data.json (separate from test logic).
 * Each JSON case becomes one Playwright test, so adding a case to the JSON
 * file automatically adds a test — no code change needed.
 */

interface Expected {
  outcome: 'success' | 'error';
  urlContains?: string;
  pageTitle?: string;
  errorMessage?: string;
}

interface LoginTestCase {
  id: string;
  description: string;
  username: string;
  password: string;
  expected: Expected;
}

const testCases = loginData.testCases as LoginTestCase[];

test.describe('SauceDemo Login — data-driven (JSON)', () => {
  for (const tc of testCases) {
    test(`${tc.id}: ${tc.description}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);

      await test.step('Open the login page', async () => {
        await loginPage.goto();
      });

      await test.step(
        `Login with username="${tc.username}" password="${tc.password ? '********' : '(empty)'}"`,
        async () => {
          await loginPage.login(tc.username, tc.password);
        },
      );

      if (tc.expected.outcome === 'success') {
        await test.step('Verify successful login lands on Products page', async () => {
          await inventoryPage.expectLoaded();
          if (tc.expected.urlContains) {
            await expect(page).toHaveURL(new RegExp(tc.expected.urlContains.replace('.', '\\.')));
          }
          if (tc.expected.pageTitle) {
            await expect(inventoryPage.title).toHaveText(tc.expected.pageTitle);
          }
        });
      } else {
        await test.step('Verify login is rejected with the expected error', async () => {
          await loginPage.expectError(tc.expected.errorMessage ?? '');
          await loginPage.expectStillOnLoginPage();
        });
      }
    });
  }
});
