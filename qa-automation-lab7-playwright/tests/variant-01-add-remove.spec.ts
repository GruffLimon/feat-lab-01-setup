import { test, expect } from '@playwright/test';

test.describe('Варіант 1 — /add_remove_elements', () => {
  test('додає 5 елементів і видаляє 2 із контролем кількості після кожного кроку', async ({
    page,
  }) => {
    await page.goto('/add_remove_elements/');

    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });

    await expect(deleteButtons).toHaveCount(0);

    for (let i = 1; i <= 5; i++) {
      await addButton.click();
      await expect(deleteButtons).toHaveCount(i);
    }

    await deleteButtons.last().click();
    await expect(deleteButtons).toHaveCount(4);

    await deleteButtons.last().click();
    await expect(deleteButtons).toHaveCount(3);
  });

  test('повторне відкриття сторінки повертає порожній список елементів', async ({ page }) => {
    await page.goto('/add_remove_elements/');
    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });

    await addButton.click();
    await expect(deleteButtons).toHaveCount(1);

    await page.reload();
    await expect(deleteButtons).toHaveCount(0);
  });
});
