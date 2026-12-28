import { expect, test } from '@playwright/test';
test('private workspace redirects to sign in', async ({ page }) => {
  await page.goto('/overview', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await page.getByRole('button', { name: 'Create an account' }).click();
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
});
