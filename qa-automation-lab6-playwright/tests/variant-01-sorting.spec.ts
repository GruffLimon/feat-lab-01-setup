import { test, expect } from '@playwright/test';
import { USERS } from './data';

test.describe('Варіант 1 — Сортування каталогу', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('сортування за спаданням ціни (hilo) впорядковує товари', async ({ page }) => {
    const sortSelect = page.locator('[data-test="product-sort-container"]');
    await expect(sortSelect).toBeEnabled();
    await sortSelect.selectOption('hilo');

    const prices = await page.locator('[data-test="inventory-item-price"]').allTextContents();
    const numericPrices = prices.map((raw) => Number(raw.replace('$', '').trim()));

    expect(numericPrices.length).toBeGreaterThan(0);
    expect(numericPrices).toEqual([...numericPrices].sort((a, b) => b - a));
  });

  test('сортування за назвою від Z до A перевіряє перший і останній елементи', async ({ page }) => {
    const sortSelect = page.locator('[data-test="product-sort-container"]');
    await expect(sortSelect).toBeEnabled();
    await sortSelect.selectOption('za');

    const names = page.locator('[data-test="inventory-item-name"]');
    await expect(names).toHaveCount(6);

    const allNames = await names.allTextContents();
    const expectedOrder = [...allNames].sort((a, b) => b.localeCompare(a));

    await expect(names.first()).toHaveText(expectedOrder[0]!);
    await expect(names.last()).toHaveText(expectedOrder.at(-1)!);
  });
});
