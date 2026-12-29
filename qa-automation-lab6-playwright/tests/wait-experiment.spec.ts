import { test, expect } from '@playwright/test';
import { USERS } from './data';

test.describe('Експеримент із механізмом очікування (performance_glitch_user)', () => {
  test('очікувальне твердження стабільно дочікується переходу до каталогу', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.slow.username);
    await page.getByPlaceholder('Password').fill(USERS.slow.password);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByText('Products')).toBeVisible();
  });
});
