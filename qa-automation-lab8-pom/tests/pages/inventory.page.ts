import { type Locator, type Page } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';
import { ProductCardComponent } from '../components/product-card.component';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly header: HeaderComponent;
  private readonly items: Locator;
  private readonly sortSelect: Locator;
  private readonly priceLabels: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page.locator('[data-test="primary-header"]'));
    this.items = page.locator('[data-test="inventory-item"]');
    this.sortSelect = page.locator('[data-test="product-sort-container"]');
    this.priceLabels = page.locator('[data-test="inventory-item-price"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  product(name: string): ProductCardComponent {
    return new ProductCardComponent(this.items.filter({ hasText: name }));
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async prices(): Promise<number[]> {
    const raw = await this.priceLabels.allTextContents();
    return raw.map((value) => Number(value.replace('$', '').trim()));
  }
}
