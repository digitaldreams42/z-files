import { test, expect } from '@playwright/test';

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as buyer before each test
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/dashboard/);
  });

  test('should allow buyer to purchase with Mobile Money', async ({ page }) => {
    // Browse to product page
    await page.goto('/products/test-product');
    await page.click('button:has-text("Buy Now")');
    
    // Proceed to checkout
    await page.click('button:has-text("Checkout")');
    
    // Fill checkout form
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="name"]', 'Test Buyer');
    await page.fill('input[name="phone"]', '123456789');
    await page.selectOption('select[name="paymentMethod"]', 'mobileMoney');
    await page.click('button:has-text("Pay")');
    
    // Expect to be redirected to payment page
    await expect(page).toHaveURL(/payment\/mobile-money/);
  });
  
  test('should allow buyer to purchase with Paystack', async ({ page }) => {
    // Browse to product page
    await page.goto('/products/test-product');
    await page.click('button:has-text("Buy Now")');
    
    // Proceed to checkout
    await page.click('button:has-text("Checkout")');
    
    // Fill checkout form
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="name"]', 'Test Buyer');
    await page.fill('input[name="phone"]', '123456789');
    await page.selectOption('select[name="paymentMethod"]', 'paystack');
    await page.click('button:has-text("Pay")');
    
    // Expect to be redirected to Paystack
    await expect(page).toHaveURL(/paystack/);
  });
  
  test('should allow buyer to purchase with Flutterwave', async ({ page }) => {
    // Browse to product page
    await page.goto('/products/test-product');
    await page.click('button:has-text("Buy Now")');
    
    // Proceed to checkout
    await page.click('button:has-text("Checkout")');
    
    // Fill checkout form
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="name"]', 'Test Buyer');
    await page.fill('input[name="phone"]', '123456789');
    await page.selectOption('select[name="paymentMethod"]', 'flutterwave');
    await page.click('button:has-text("Pay")');
    
    // Expect to be redirected to Flutterwave
    await expect(page).toHaveURL(/flutterwave/);
  });
});