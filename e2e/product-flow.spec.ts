import { expect, test } from "@playwright/test";

test.describe("Product Management Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Login as seller before each test
    await page.goto("/login");
    await page.fill('input[name="email"]', "seller@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/dashboard/);
  });

  test("should allow seller to create a digital product", async ({ page }) => {
    // Navigate to product management
    await page.click("text=Products");
    await page.click("text=Create Product");

    // Fill product form
    await page.fill('input[name="title"]', "Digital Test Product");
    await page.fill(
      'textarea[name="description"]',
      "This is a test digital product"
    );
    await page.fill('input[name="price"]', "19.99");
    await page.selectOption('select[name="currency"]', "ZMW");
    await page.selectOption('select[name="type"]', "digital");
    await page.click('button[type="submit"]');

    // Expect to see success message
    await expect(
      page.locator("text=Product created successfully")
    ).toBeVisible();

    // Expect to be redirected to products list
    await expect(page).toHaveURL(/dashboard\/products/);
  });

  test("should allow seller to create a course product", async ({ page }) => {
    // Navigate to product management
    await page.click("text=Products");
    await page.click("text=Create Product");

    // Fill product form
    await page.fill('input[name="title"]', "Course Test Product");
    await page.fill(
      'textarea[name="description"]',
      "This is a test course product"
    );
    await page.fill('input[name="price"]', "49.99");
    await page.selectOption('select[name="currency"]', "ZMW");
    await page.selectOption('select[name="type"]', "course");
    await page.click('button[type="submit"]');

    // Expect to see success message
    await expect(
      page.locator("text=Product created successfully")
    ).toBeVisible();
  });

  test("should allow seller to create a subscription product", async ({
    page,
  }) => {
    // Navigate to product management
    await page.click("text=Products");
    await page.click("text=Create Product");

    // Fill product form
    await page.fill('input[name="title"]', "Subscription Test Product");
    await page.fill(
      'textarea[name="description"]',
      "This is a test subscription product"
    );
    await page.fill('input[name="price"]', "9.99");
    await page.selectOption('select[name="currency"]', "ZMW");
    await page.selectOption('select[name="type"]', "subscription");
    await page.click('button[type="submit"]');

    // Expect to see success message
    await expect(
      page.locator("text=Product created successfully")
    ).toBeVisible();
  });

  test("should allow seller to edit a product", async ({ page }) => {
    // Navigate to product management
    await page.click("text=Products");

    // Find and click edit button for first product
    await page.click('button:has-text("Edit")');

    // Change product title
    await page.fill('input[name="title"]', "Updated Test Product");
    await page.click('button[type="submit"]');

    // Expect to see success message
    await expect(
      page.locator("text=Product updated successfully")
    ).toBeVisible();
  });
});
