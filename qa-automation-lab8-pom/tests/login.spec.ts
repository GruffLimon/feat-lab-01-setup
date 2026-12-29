import { test, expect } from './fixtures';

test.describe('Вхід до системи', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('відхиляє порожній логін', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.loginAs('', '');
    await expect(loginPage.error).toContainText(/Username is required/i);
  });

  test('заблокований користувач отримує повідомлення про помилку', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.loginAs('locked_out_user', 'secret_sauce');
    await expect(loginPage.error).toContainText(/locked out/i);
  });
});
