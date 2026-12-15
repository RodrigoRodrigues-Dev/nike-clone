import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3132';
const srv = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: {
    ...process.env,
    HOST: '127.0.0.1',
    PORT: '3132',
    NUXT_CONTENT_SOURCE: 'snapshot'
  },
  stdio: 'inherit'
});
try {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(base + '/api/products')).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader'
    ]
  });
  try {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      // Test application interactions independently of external media delivery. All original URLs verified separately.
      await page.route('https://res.cloudinary.com/**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="592" height="592"><rect width="592" height="592" fill="#eee"/></svg>'
        })
      );
      await page.goto(base + '/Releases', { waitUntil: 'domcontentloaded' });
      await page.locator('.product-card').last().waitFor();
      assert.equal(await page.locator('.product-card').count(), 12);
      await page.waitForTimeout(800);
      if (viewport.width > 960) {
        await page
          .locator('.filters__categories-item')
          .filter({ hasText: /^Shoes$/ })
          .click();
        assert.equal(await page.locator('.product-card').count(), 4);
        await page.locator('.products-header__category-value').first().click();
        assert.equal(await page.locator('.product-card').count(), 12);
      }
      await page.locator('.header__search').click();
      await page.locator('.search-results__search__input').fill('Jordan Air');
      await page.waitForTimeout(700);
      assert.equal(
        await page.locator('.search-results__products-card').count(),
        1
      );
      assert.match(
        await page.locator('.search-results__products-card__title').innerText(),
        /Jordan Air/
      );
      await page.locator('.search-results__cancel').click();
      await page.locator('.product-card').first().click();
      await page.waitForURL('**/Releases/Jordan?product=1');
      await page.locator('.product-view__name').waitFor();
      assert.equal(
        (await page.locator('.product-view__name').innerText()).trim(),
        'Jordan'
      );
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('.product-view__sizes > div').first().waitFor();
      await page.locator('.product-view__sizes > div').first().click();
      await page.locator('.product-view__btn--add-cart').click();
      await page.locator('.product-view__btn--add-fav').click();
      await page.locator('.header a[href="/Cart"]').first().click();
      await page.waitForURL('**/Cart');
      await page.locator('.cart__bag-item').first().waitFor();
      assert.equal(await page.locator('.cart__bag-item').count(), 1);
      await page.locator('.header a[href="/Favorites"]').first().click();
      await page.waitForURL('**/Favorites');
      await page.locator('.favorites__items > div').first().waitFor();
      await page.goto(base + '/Releases/Nike%20Court%20Legacy?product=11', {
        waitUntil: 'domcontentloaded'
      });
      await page.locator('.product-view__subtitle').waitFor();
      assert.match(
        await page.locator('.product-view__subtitle').innerText(),
        /Big Kids/
      );
      await page.goto(base + '/Releases', { waitUntil: 'domcontentloaded' });
      await page.locator('.product-card').first().waitFor();
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      );
      console.log(
        'viewport',
        viewport.width,
        'errors',
        errors,
        'horizontalOverflow',
        overflow
      );
      assert.deepEqual(errors, []);
      assert.equal(overflow, false);
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  srv.kill();
}
