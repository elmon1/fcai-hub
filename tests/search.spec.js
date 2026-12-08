const { test, expect } = require('@playwright/test');
const { gotoApp, collectPageErrors } = require('./helpers');

test.describe('search', () => {
  test('finds results for a real subject', async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, '#/search/ماث', '.section__title');

    await expect(page.locator('.section__title').first()).toContainText('ماث');
    // The hint shows the result count, e.g. "123 نتيجة".
    await expect(page.locator('.section__hint').first()).not.toBeEmpty();
    // At least one result row links to a file or folder.
    await expect(page.locator('#main .items a').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('shows the empty state for a nonsense query', async ({ page }) => {
    await gotoApp(page, '#/search/zzzqqqxxyy', '.section__title');
    await expect(page.locator('.empty__title').first()).toBeVisible();
  });
});
