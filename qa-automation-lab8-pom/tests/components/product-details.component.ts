import { type Locator } from '@playwright/test';

export interface ProductInfo {
  readonly name: string;
  readonly price: string;
  readonly description: string;
}

export class ProductDetailsComponent {
  readonly name: Locator;
  readonly price: Locator;
  readonly description: Locator;
  private readonly addButton: Locator;
  private readonly removeButton: Locator;

  constructor(readonly root: Locator) {
    this.name = root.locator('[data-test="inventory-item-name"]');
    this.price = root.locator('[data-test="inventory-item-price"]');
    this.description = root.locator('[data-test="inventory-item-desc"]');
    this.addButton = root.getByRole('button', { name: 'Add to cart' });
    this.removeButton = root.getByRole('button', { name: 'Remove' });
  }

  async readInfo(): Promise<ProductInfo> {
    return {
      name: (await this.name.innerText()).trim(),
      price: (await this.price.innerText()).trim(),
      description: (await this.description.innerText()).trim(),
    };
  }

  async addToCart(): Promise<void> {
    await this.addButton.click();
  }

  async remove(): Promise<void> {
    await this.removeButton.click();
  }
}
