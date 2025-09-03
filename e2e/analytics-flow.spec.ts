import { test, expect } from '@playwright/test';

test.describe('Analytics Flow', () => {
  test('should display seller dashboard analytics', async ({ page }) => {
    // Login as seller
    await page.goto('/login');
    await page.fill('input[name="email"]', 'seller@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to analytics dashboard
    await page.goto('/dashboard/analytics');
    
    // Expect to see analytics cards
    await expect(page.locator('text=Total Revenue')).toBeVisible();
    await expect(page.locator('text=Total Orders')).toBeVisible();
    await expect(page.locator('text=Conversion Rate')).toBeVisible();
    await expect(page.locator('text=Avg. Order Value')).toBeVisible();
  });
  
  test('should display affiliate analytics', async ({ page }) => {
    // Login as affiliate
    await page.goto('/login');
    await page.fill('input[name="email"]', 'affiliate@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to affiliate analytics
    await page.goto('/dashboard/affiliate/analytics');
    
    // Expect to see affiliate analytics cards
    await expect(page.locator('text=Total Clicks')).toBeVisible();
    await expect(page.locator('text=Conversions')).toBeVisible();
    await expect(page.locator('text=Total Commission')).toBeVisible();
    await expect(page.locator('text=Paid Commission')).toBeVisible();
  });
  
  test('should display admin platform metrics', async ({ page }) => {
    // Login as admin
    await page.goto('/login');
    await page.fill('input[name="email"]', 'admin@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to admin dashboard
    await page.goto('/admin');
    
    // Expect to see platform metrics
    await expect(page.locator('text=Total Users')).toBeVisible();
    await expect(page.locator('text=Total Sellers')).toBeVisible();
    await expect(page.locator('text=Total Orders')).toBeVisible();
    await expect(page.locator('text=Total Revenue')).toBeVisible();
  });
});