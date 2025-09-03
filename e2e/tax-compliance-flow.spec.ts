import { test, expect } from '@playwright/test';

test.describe('Tax and Compliance Flow', () => {
  test('should calculate VAT on orders', async ({ page }) => {
    // Login as buyer
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Browse to product page
    await page.goto('/products/test-product');
    await page.click('button:has-text("Buy Now")');
    
    // Proceed to checkout
    await page.click('button:has-text("Checkout")');
    
    // Check that VAT is calculated and displayed
    await expect(page.locator('text=Tax')).toBeVisible();
    await expect(page.locator('text=ZMW')).toBeVisible();
  });
  
  test('should generate invoice for order', async ({ page }) => {
    // Login as buyer
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to order history
    await page.goto('/dashboard/library');
    
    // Find order and click to view invoice
    await page.click('button:has-text("View Invoice")');
    
    // Expect to see invoice details
    await expect(page.locator('text=Tax Invoice')).toBeVisible();
    await expect(page.locator('text=TPIN')).toBeVisible();
  });
  
  test('should allow buyer to request refund', async ({ page }) => {
    // Login as buyer
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to order history
    await page.goto('/dashboard/library');
    
    // Find order and click to request refund
    await page.click('button:has-text("Request Refund")');
    
    // Fill refund request form
    await page.fill('textarea[name="reason"]', 'Product does not meet expectations');
    await page.click('button[type="submit"]');
    
    // Expect to see success message
    await expect(page.locator('text=Refund request submitted successfully')).toBeVisible();
  });
});