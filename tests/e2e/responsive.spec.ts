import { test, expect } from '@playwright/test';

const routes = [
  '/',
  '/seo/services/',
  '/blog/seo/what-is-semantic-seo/',
  '/contact-us/',
];

test('representative routes render with one H1 and no horizontal overflow', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toBeVisible();
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflows, `horizontal overflow at ${route}`).toBeFalsy();
  }
});

test('unknown route returns a genuine 404', async ({ page }) => {
  const response = await page.goto('/this-route-does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '404 - Page Not Found' })).toBeVisible();
});
