import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  private readonly items: Locator;
  private readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async itemsCount(): Promise<number> {
    return this.items.count();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
