import { expect, test } from "@playwright/test";

test.describe("Affiliate Flow", () => {
  test("should allow user to become an affiliate", async ({ page }) => {
    // Login as user
    await page.goto("/login");
    await page.fill('input[name="email"]', "user@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Navigate to affiliate registration
    await page.click("text=Become an Affiliate");

    // Fill affiliate registration form
    await page.fill('input[name="website"]', "https://myblog.com");
    await page.fill(
      'textarea[name="experience"]',
      "I have experience with affiliate marketing"
    );
    await page.fill(
      'textarea[name="audience"]',
      "I have an audience of tech enthusiasts"
    );
    await page.click('button[type="submit"]');

    // Expect to be redirected to affiliate dashboard
    await expect(page).toHaveURL(/dashboard\/affiliate/);
  });

  test("should allow affiliate to generate referral link", async ({ page }) => {
    // Login as affiliate
    await page.goto("/login");
    await page.fill('input[name="email"]', "affiliate@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Navigate to affiliate dashboard
    await page.goto("/dashboard/affiliate");

    // Copy referral link
    await page.click('button:has-text("Copy")');

    // Expect to see success message
    await expect(page.locator("text=Link copied to clipboard")).toBeVisible();
  });

  test("should track affiliate clicks", async ({ page }) => {
    // Visit storefront with affiliate referral
    await page.goto("/store?ref=affiliate123");

    // Check that affiliate cookie is set
    const cookies = await page.context().cookies();
    const affiliateCookie = cookies.find(
      (cookie) => cookie.name === "affiliate"
    );
    expect(affiliateCookie).toBeDefined();
    expect(affiliateCookie?.value).toBe("affiliate123");
  });
});
