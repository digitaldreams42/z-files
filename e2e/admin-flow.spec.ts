import { test, expect } from '@playwright/test';

test.describe('Admin Flow', () => {
  test('should allow admin to view user management', async ({ page }) => {
    // Login as admin
    await page.goto('/login');
    await page.fill('input[name="email"]', 'admin@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to admin dashboard
    await page.goto('/admin');
    
    // Click on user management
    await page.click('text=User Management');
    
    // Expect to see users table
    await expect(page.locator('table')).toBeVisible();
  });
  
  test('should allow admin to verify sellers', async ({ page }) => {
    // Login as admin
    await page.goto('/login');
    await page.fill('input[name="email"]', 'admin@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to seller verification
    await page.goto('/admin/verification');
    
    // Find pending seller and approve
    await page.click('button:has-text("Approve")');
    
    // Expect to see success message
    await expect(page.locator('text=Seller approved successfully')).toBeVisible();
  });
  
  test('should allow admin to view audit logs', async ({ page }) => {
    // Login as admin
    await page.goto('/login');
    await page.fill('input[name="email"]', 'admin@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to audit logs
    await page.goto('/admin/audit-logs');
    
    // Expect to see audit logs table
    await expect(page.locator('table')).toBeVisible();
  });
});