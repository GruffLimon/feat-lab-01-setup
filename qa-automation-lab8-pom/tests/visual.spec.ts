import { test, expect } from './fixtures';

test('сторінка каталогу', { tag: '@visual' }, async ({ inventoryPage, page }) => {
  await expect(inventoryPage.header.cartBadge).toHaveCount(0);
  await expect(page).toHaveScreenshot('inventory.png', {
    fullPage: true,
    animations: 'disabled',
    maxDiffPixelRatio: 0.01,
    mask: [page.locator('[data-test="shopping-cart-badge"]')],
  });
});
