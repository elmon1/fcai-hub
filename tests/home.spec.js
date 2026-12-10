const { test, expect } = require("@playwright/test");
const { gotoApp, expectNoHorizontalOverflow, collectPageErrors } = require("./helpers");

test.describe("home page", () => {
  test("loads, shows the hero and the 12 subjects (784 files)", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page);

    await expect(page).toHaveTitle(/FCAI Hub/);
    await expect(page.getByTestId("hero-title")).toHaveText("كل موادك في مكان واحد");
    await expect(page.getByTestId("search-input")).toBeVisible();
    await expect(page.getByTestId("search-input")).toHaveAttribute(
      "placeholder",
      "ابحث في كل الملفات…",
    );

    // Subjects come from data/library.json (12 folders, 784 files).
    await expect(page.getByTestId("subject-card")).toHaveCount(12);
    await expect(page.getByTestId("stat-subjects")).toHaveText("12");
    await expect(page.getByTestId("stat-files")).toHaveText("784");
    for (const subject of ["ماث 1", "فيزياء 1", "إلكترونيات", "أساسيات تكنولوجيا المعلومات"]) {
      await expect(page.getByText(subject, { exact: true }).first()).toBeVisible();
    }
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    expect(errors).toEqual([]);
  });

  test("has no horizontal overflow", async ({ page }) => {
    await gotoApp(page);
    await expectNoHorizontalOverflow(page);
  });

  test("footer names Assiut University, not Cairo", async ({ page }) => {
    await gotoApp(page);
    await expect(page.locator(".footer")).toContainText("جامعة أسيوط");
    await expect(page.locator(".footer")).not.toContainText("القاهرة");
  });

  test("search box navigates to the search view", async ({ page }) => {
    await gotoApp(page);
    await page.getByTestId("search-input").fill("ماث");
    await expect(page).toHaveURL(/#\/search\/%D9%85%D8%A7%D8%AB/);
    await expect(page.getByTestId("section-title").first()).toContainText("ماث");
  });

  test("subject card opens the folder view (not a search)", async ({ page }) => {
    await gotoApp(page);
    await page.getByTestId("subject-card").first().click();
    await expect(page).toHaveURL(/#\/f\//);
    await expect(page.getByTestId("folder-items")).toBeVisible();
    // Subjects contain only sub-folders (no direct files), so the folder
    // view lists folder rows; opening one shows its files.
    await expect(page.getByTestId("folder-row").first()).toBeVisible();
    await page.getByTestId("folder-row").first().click();
    await expect(page).toHaveURL(/#\/f\//);
    await expect(page.getByTestId("file-row").first()).toBeVisible();
  });

  test("theme toggle switches data-theme", async ({ page }) => {
    await gotoApp(page);
    const before = await page.locator("html").getAttribute("data-theme");
    await page.getByTestId("theme-btn").click();
    const after = await page.locator("html").getAttribute("data-theme");
    expect(after).not.toBe(before);
  });

  test("language toggle switches lang and dir", async ({ page }) => {
    await gotoApp(page);
    await page.getByTestId("lang-btn").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByTestId("hero-title")).toHaveText("All your course material, one place");
  });

  test("bottom nav has all six sections", async ({ page }) => {
    await gotoApp(page);
    for (const nav of ["nav-home", "nav-browse", "nav-gpa", "nav-saved", "nav-ask", "nav-explain"]) {
      await expect(page.getByTestId(nav)).toBeVisible();
    }
  });
});
