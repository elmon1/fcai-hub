const { test, expect } = require("@playwright/test");
const { gotoApp, collectPageErrors } = require("./helpers");

test.describe("search", () => {
  test("finds results for a real subject", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/search/ماث", '[data-testid="section-title"]');

    await expect(page.getByTestId("section-title").first()).toContainText("ماث");
    // The hint shows the result count, e.g. "123 نتيجة".
    await expect(page.getByTestId("section-hint").first()).not.toBeEmpty();
    // At least one result row links to a file on Drive.
    await expect(page.locator("#main .items a").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("shows the empty state for a nonsense query", async ({ page }) => {
    await gotoApp(page, "#/search/zzzqqqxxyy", '[data-testid="section-title"]');
    await expect(page.getByTestId("empty-title").first()).toBeVisible();
  });

  test("star toggle marks a file saved (and saved view lists it)", async ({ page }) => {
    await gotoApp(page, "#/search/ماث", '[data-testid="section-title"]');
    const star = page.getByTestId("star-btn").first();
    await star.click();
    await expect(star).toHaveClass(/starred/);

    await page.goto("/#/saved", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("file-row").first()).toBeVisible();
  });
});
