import { test, expect } from '@playwright/test';

test.describe('Subscription Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as buyer before each test
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/dashboard/);
  });

  test('should allow buyer to subscribe to a product', async ({ page }) => {
    // Browse to subscription product page
    await page.goto('/products/subscription-product');
    await page.click('button:has-text("Subscribe")');
    
    // Proceed to subscription checkout
    await page.click('button:has-text("Subscribe Now")');
    
    // Fill subscription form
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="name"]', 'Test Buyer');
    await page.fill('input[name="phone"]', '123456789');
    await page.selectOption('select[name="paymentMethod"]', 'mobileMoney');
    await page.click('button:has-text("Subscribe")');
    
    // Expect to be redirected to payment page
    await expect(page).toHaveURL(/payment\/mobile-money/);
  });
  
  test('should allow buyer to cancel subscription', async ({ page }) => {
    // Navigate to subscriptions page
    await page.goto('/dashboard/subscriptions');
    
    // Find and click cancel button for first subscription
    await page.click('button:has-text("Cancel")');
    
    // Confirm cancellation
    await page.click('button:has-text("Confirm")');
    
    // Expect to see success message
    await expect(page.locator('text=Subscription cancelled successfully')).toBeVisible();
  });
  
  test('should allow buyer to pause and resume subscription', async ({ page }) => {
    // Navigate to subscriptions page
    await page.goto('/dashboard/subscriptions');
    
    // Find and click pause button for first subscription
    await page.click('button:has-text("Pause")');
    
    // Expect to see paused status
    await expect(page.locator('text=Paused')).toBeVisible();
    
    // Find and click resume button for first subscription
    await page.click('button:has-text("Resume")');
    
    // Expect to see active status
    await expect(page.locator('text=Active')).toBeVisible();
  });
});