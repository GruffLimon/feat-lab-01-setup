import { type Page } from '@playwright/test';
import { ProductDetailsComponent } from '../components/product-details.component';

export class ProductDetailsPage {
  readonly details: ProductDetailsComponent;

  constructor(private readonly page: Page) {
    this.details = new ProductDetailsComponent(page.locator('.inventory_details'));
  }
}
