# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> unknown route returns a genuine 404
- Location: tests\e2e\responsive.spec.ts:20:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4322/this-route-does-not-exist/
Call log:
  - navigating to "http://127.0.0.1:4322/this-route-does-not-exist/", waiting until "load"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | const routes = [
  4  |   '/',
  5  |   '/seo/services/',
  6  |   '/blog/seo/what-is-semantic-seo/',
  7  |   '/contact-us/',
  8  | ];
  9  | 
  10 | test('representative routes render with one H1 and no horizontal overflow', async ({ page }) => {
  11 |   for (const route of routes) {
  12 |     await page.goto(route);
  13 |     await expect(page.locator('h1')).toHaveCount(1);
  14 |     await expect(page.locator('main')).toBeVisible();
  15 |     const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  16 |     expect(overflows, `horizontal overflow at ${route}`).toBeFalsy();
  17 |   }
  18 | });
  19 | 
  20 | test('unknown route returns a genuine 404', async ({ page }) => {
> 21 |   const response = await page.goto('/this-route-does-not-exist/');
     |                               ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4322/this-route-does-not-exist/
  22 |   expect(response?.status()).toBe(404);
  23 |   await expect(page.getByRole('heading', { name: '404 - Page Not Found' })).toBeVisible();
  24 | });
  25 | 
```