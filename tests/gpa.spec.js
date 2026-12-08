const { test, expect } = require('@playwright/test');
const { gotoApp, collectPageErrors } = require('./helpers');

// GPA defaults come from js/gpa.js: the 8 subjects with credits > 0
// (3+3+3+3+2+2+1+1 = 18 hours), all grades empty at first.
test.describe('GPA calculator', () => {
  test('renders 8 rows and computes the GPA from the grades', async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, '#/gpa', '.gpa-table');

    await expect(page.locator('.section__title').first()).toHaveText('حاسبة المعدل التراكمي');
    const rows = page.locator('.gpa-table tbody tr');
    await expect(rows).toHaveCount(8);
    await expect(page.locator('#gpaSem')).toHaveText('—');

    // One A (4.0) in a 3-hour subject => GPA 4.00, 3 graded hours.
    await page.locator('select[data-field="grade"]').first().selectOption('A');
    await expect(page.locator('#gpaSem')).toHaveText('4.00');
    await expect(page.locator('#gpaCredits')).toHaveText('3');

    // A (4.0 x 3h) + B (3.0 x 3h) => (12 + 9) / 6 = 3.50.
    await page.locator('select[data-field="grade"]').nth(1).selectOption('B');
    await expect(page.locator('#gpaSem')).toHaveText('3.50');
    await expect(page.locator('#gpaCredits')).toHaveText('6');

    expect(errors).toEqual([]);
  });

  test('persists the GPA after reload (localStorage)', async ({ page }) => {
    await gotoApp(page, '#/gpa', '.gpa-table');
    await page.locator('select[data-field="grade"]').first().selectOption('A');
    await expect(page.locator('#gpaSem')).toHaveText('4.00');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.section__title').first().waitFor({ timeout: 30000 });
    await expect(page.locator('#gpaSem')).toHaveText('4.00');
  });
});
