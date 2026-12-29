import { type Locator } from '@playwright/test';
import type { ProductInfo } from './product-details.component';

export class ProductCardComponent {
  private readonly titleLink: Locator;
  private readonly priceLabel: Locator;
  private readonly descLabel: Locator;
  private readonly addButton: Locator;
  private readonly removeButton: Locator;

  constructor(readonly root: Locator) {
    this.titleLink = root.locator('[data-test="inventory-item-name"]');
    this.priceLabel = root.locator('[data-test="inventory-item-price"]');
    this.descLabel = root.locator('[data-test="inventory-item-desc"]');
    this.addButton = root.getByRole('button', { name: 'Add to cart' });
    this.removeButton = root.getByRole('button', { name: 'Remove' });
  }

  async readInfo(): Promise<ProductInfo> {
    return {
      name: (await this.titleLink.innerText()).trim(),
      price: (await this.priceLabel.innerText()).trim(),
      description: (await this.descLabel.innerText()).trim(),
    };
  }

  async addToCart(): Promise<void> {
    await this.addButton.click();
  }

  async remove(): Promise<void> {
    await this.removeButton.click();
  }

  async openDetails(): Promise<void> {
    await this.titleLink.click();
  }
}
