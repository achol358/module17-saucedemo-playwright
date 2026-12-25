import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the SauceDemo inventory (products) page shown after a
 * successful login: https://www.saucedemo.com/inventory.html
 */
export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly inventoryContainer: Locator;
  readonly inventoryItems: Locator;
  readonly shoppingCartLink: Locator;
  readonly burgerMenuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.inventoryContainer = page.locator('[data-test="inventory-container"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.shoppingCartLink = page.locator('[data-test="shopping-cart-link"]');
    this.burgerMenuButton = page.getByRole('button', { name: 'Open Menu' });
  }

  /** Assert a successful login landed us on the Products page. */
  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.title).toHaveText('Products');
    await expect(this.inventoryContainer).toBeVisible();
    // SauceDemo lists 6 products for standard_user.
    await expect(this.inventoryItems).toHaveCount(6);
    await expect(this.shoppingCartLink).toBeVisible();
  }
}
