import { expect, test } from "@playwright/test";

test.describe("Support Flow", () => {
  test("should allow user to create a support ticket", async ({ page }) => {
    // Login as user
    await page.goto("/login");
    await page.fill('input[name="email"]', "user@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Navigate to support page
    await page.goto("/dashboard/support/new");

    // Fill support ticket form
    await page.fill('input[name="subject"]', "Issue with product download");
    await page.selectOption('select[name="category"]', "product");
    await page.fill(
      'textarea[name="message"]',
      "I am unable to download the product I purchased."
    );
    await page.click('button[type="submit"]');

    // Expect to see success message
    await expect(
      page.locator("text=Support ticket submitted successfully")
    ).toBeVisible();
  });

  test("should allow support staff to respond to ticket", async ({ page }) => {
    // Login as support staff
    await page.goto("/login");
    await page.fill('input[name="email"]', "support@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Navigate to support tickets
    await page.goto("/support/tickets");

    // Find and click on first ticket
    await page.click('button:has-text("View")');

    // Fill response form
    await page.fill(
      'textarea[name="response"]',
      "Thank you for contacting support. We are looking into this issue."
    );
    await page.click('button:has-text("Send Response")');

    // Expect to see success message
    await expect(page.locator("text=Response sent successfully")).toBeVisible();
  });
});
