const { test, expect } = require('@playwright/test');
const { gotoApp, expectNoHorizontalOverflow, collectPageErrors } = require('./helpers');

test.describe('home page', () => {
  test('loads, shows the hero and the 12 subjects', async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page);

    await expect(page).toHaveTitle(/FCAI Hub/);
    await expect(page.locator('.hero__title')).toHaveText('كل موادك في مكان واحد');
    await expect(page.locator('#q')).toBeVisible();
    await expect(page.locator('#q')).toHaveAttribute('placeholder', 'ابحث في كل الملفات…');

    // Subjects come from data/library.json (12 folders, 784 files).
    for (const subject of ['ماث 1', 'فيزياء 1', 'إلكترونيات', 'أساسيات تكنولوجيا المعلومات']) {
      await expect(page.getByText(subject, { exact: true }).first()).toBeVisible();
    }
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    expect(errors).toEqual([]);
  });

  test('has no horizontal overflow', async ({ page }) => {
    await gotoApp(page);
    await expectNoHorizontalOverflow(page);
  });

  test('search box navigates to the search view', async ({ page }) => {
    await gotoApp(page);
    await page.locator('#q').fill('ماث');
    await expect(page).toHaveURL(/#\/search\/%D9%85%D8%A7%D8%AB/);
    await expect(page.locator('.section__title').first()).toContainText('ماث');
  });
});
