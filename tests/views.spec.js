const { test, expect } = require("@playwright/test");
const { gotoApp, collectPageErrors } = require("./helpers");

// Physics 1 folder id (from js/config.js SUBJECTS).
const PHYSICS_ID = "1ykeP52ZKYhF7wgx1eUjxJKbI-JL684XP";

test.describe("browse / folder / category", () => {
  test("browse lists all 12 subjects", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/browse", '[data-testid="section-title"]');
    await expect(page.getByTestId("subject-card")).toHaveCount(12);
    expect(errors).toEqual([]);
  });

  test("folder view shows the lab banner for Physics 1", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/f/" + PHYSICS_ID, '[data-testid="section-title"]');
    await expect(page.getByTestId("section-title").first()).toContainText("فيزياء 1");
    await expect(page.getByTestId("lab-banner")).toBeVisible();
    await expect(page.getByTestId("lab-banner")).toContainText("9 تجارب");
    await expect(page.getByTestId("folder-items")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("category view groups files by subject", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(
      page,
      "#/c/" + encodeURIComponent("شرح ومحاضرات"),
      '[data-testid="section-title"]',
    );
    await expect(page.getByTestId("section-title").first()).toContainText("شرح ومحاضرات");
    await expect(page.getByTestId("file-row").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("saved / alerts / about", () => {
  test("saved is empty at first", async ({ page }) => {
    await gotoApp(page, "#/saved", '[data-testid="section-title"]');
    await expect(page.getByTestId("section-title").first()).toContainText("المحفوظات");
    await expect(page.getByTestId("empty-state")).toBeVisible();
  });

  test("alerts view renders and a reminder can be added", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/alerts", '[data-testid="section-title"]');
    await expect(page.getByTestId("section-title").first()).toContainText("التنبيهات");
    await expect(page.locator("#rem-title")).toBeVisible();

    await page.locator("#rem-title").fill("تسليم سكشن ماث");
    await page.locator('form[data-action-form="rem-add"] button[type="submit"]').click();
    await expect(page.getByTestId("rem-item").first()).toContainText("تسليم سكشن ماث");
    expect(errors).toEqual([]);
  });

  test("about view renders its settings", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/about", '[data-testid="section-title"]');
    await expect(page.getByTestId("section-title").first()).toContainText("عن التطبيق");
    await expect(page.getByTestId("about-row").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("assistant / explain", () => {
  test("ask shows the empty state and answers with the local fallback", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/ask", '[data-testid="section-title"]');
    await expect(page.getByTestId("chat-log")).toBeVisible();
    await expect(page.getByTestId("section-title").first()).toContainText("مساعد المذاكرة");

    // No API is configured in the test build, so the assistant answers
    // from the local library fallback (related files + Gemini link).
    await page.locator("#ask-input").fill("فين ملخصات الفيزياء؟");
    await page.locator('form[data-action-form="ask-send"] button[type="submit"]').click();
    await expect(page.locator(".chat__msg--ai").first()).toBeVisible({ timeout: 10000 });
    expect(errors).toEqual([]);
  });

  test("explain lists 8 subjects and opens a chapter's videos", async ({ page }) => {
    const errors = collectPageErrors(page);
    await gotoApp(page, "#/explain", '[data-testid="section-title"]');
    await expect(page.getByTestId("explain-card")).toHaveCount(8);
    await page.getByTestId("explain-card").first().click();
    await expect(page.getByTestId("explain-video").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});
