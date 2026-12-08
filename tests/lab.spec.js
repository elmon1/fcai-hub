const { test, expect } = require('@playwright/test');
const { gotoApp, collectPageErrors } = require('./helpers');

test.describe('physics lab + static assets', () => {
  test('lab index lists the experiments', async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.goto('/physics-1-lab/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1').first()).toContainText('تجارب معمل فيزياء 1');
    // 9 experiment pages live under physics-1-lab/experiments/.
    const links = page.locator('a[href*="experiments/"]');
    await expect(links.first()).toBeVisible();
    expect(await links.count()).toBeGreaterThanOrEqual(8);
    expect(errors).toEqual([]);
  });

  test('a single experiment page loads', async ({ page }) => {
    await page.goto('/physics-1-lab/experiments/01-simple-pendulum.html', {
      waitUntil: 'domcontentloaded',
    });
    await expect(page.locator('h1').first()).toContainText('البندول البسيط');
  });

  test('manifest and offline page respond', async ({ page }) => {
    const manifest = await page.request.get('/manifest.json');
    expect(manifest.ok()).toBeTruthy();
    const body = await manifest.json();
    expect(body.name || body.short_name).toMatch(/FCAI Hub/);

    const offline = await page.request.get('/offline.html');
    expect(offline.ok()).toBeTruthy();
  });

  test('library.json snapshot has 12 subjects and 784 files', async ({ page }) => {
    const res = await page.request.get('/data/library.json');
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    const children = data.tree.children || [];
    expect(children).toHaveLength(12);

    let files = 0;
    const walk = (node) => {
      if (node.type === 'file') files += 1;
      (node.children || []).forEach(walk);
    };
    walk(data.tree);
    expect(files).toBe(784);
  });
});
