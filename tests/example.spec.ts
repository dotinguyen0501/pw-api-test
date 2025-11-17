import { test, expect } from '@playwright/test';

test('mock tags API on Bondar Conduit', async ({ page }) => {

  // ✅ intercept API đúng domain
  await page.route('https://conduit-api.bondaracademy.com/api/tags', async route => {
    console.log('>> Intercepted:', route.request().url());
    const mockTags = { tags: ['automation', 'playwright'] };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockTags),
    });
  });

  // ✅ clear localStorage + disable cache
  await page.goto('about:blank');
  //await page.evaluate(() => localStorage.clear());

  // ✅ vào site sau khi đã setup route và clear cache
  await page.goto('https://conduit.bondaracademy.com/', { waitUntil: 'networkidle' });

  // ✅ kiểm tra tags render ra DOM
  const tags = page.locator('.tag-list .tag-pill');
  await expect(tags).toContainText(['automation', 'playwright']);
});
