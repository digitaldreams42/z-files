import { test, expect } from '@playwright/test';

test.describe('User Authentication Flow', () => {
  test('should allow user to register', async ({ page }) => {
    await page.goto('/register');
    
    // Fill registration form
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Expect to be redirected to email verification page
    await expect(page).toHaveURL(/verify-email/);
  });
  
  test('should allow user to login', async ({ page }) => {
    await page.goto('/login');
    
    // Fill login form
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Expect to be redirected to dashboard
    await expect(page).toHaveURL(/dashboard/);
  });
});

test.describe('Seller Onboarding Flow', () => {
  test('should allow user to become a seller', async ({ page }) => {
    // Login as user
    await page.goto('/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to become seller page
    await page.click('text=Become a Seller');
    
    // Fill seller information
    await page.fill('input[name="storeName"]', 'Test Store');
    await page.fill('input[name="description"]', 'This is a test store');
    await page.click('button[type="submit"]');
    
    // Expect to be redirected to seller dashboard
    await expect(page).toHaveURL(/dashboard\/seller/);
  });
});

test.describe('Product Management Flow', () => {
  test('should allow seller to create a product', async ({ page }) => {
    // Login as seller
    await page.goto('/login');
    await page.fill('input[name="email"]', 'seller@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to product management
    await page.click('text=Products');
    await page.click('text=Create Product');
    
    // Fill product form
    await page.fill('input[name="title"]', 'Test Product');
    await page.fill('textarea[name="description"]', 'This is a test product');
    await page.fill('input[name="price"]', '29.99');
    await page.selectOption('select[name="currency"]', 'ZMW');
    await page.selectOption('select[name="type"]', 'digital');
    await page.click('button[type="submit"]');
    
    // Expect to see success message
    await expect(page.locator('text=Product created successfully')).toBeVisible();
  });
});

test.describe('Checkout Flow', () => {
  test('should allow buyer to purchase a product', async ({ page }) => {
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
    
    // Fill checkout form
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="name"]', 'Test Buyer');
    await page.fill('input[name="phone"]', '123456789');
    await page.selectOption('select[name="paymentMethod"]', 'mobileMoney');
    await page.click('button:has-text("Pay")');
    
    // Expect to be redirected to order confirmation
    await expect(page).toHaveURL(/order-confirmation/);
  });
});