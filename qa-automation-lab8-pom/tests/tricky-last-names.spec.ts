import { test, expect } from './fixtures';
import { makeCustomer } from './data/factories';
import names from './data/tricky-last-names.json';

for (const { value, reason } of names) {
  test(`прізвище: ${reason}`, async ({ inventoryPage, cartPage, checkoutPage, page }) => {
    await inventoryPage.product('Sauce Labs Backpack').addToCart();
    await inventoryPage.header.openCart();
    await cartPage.checkout();

    await checkoutPage.fillCustomer(makeCustomer({ lastName: value }));

    if (value === '') {
      await expect(checkoutPage.error).toBeVisible();
      await expect(checkoutPage.error).toContainText(/Last Name is required/i);
    } else {
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    }
  });
}
