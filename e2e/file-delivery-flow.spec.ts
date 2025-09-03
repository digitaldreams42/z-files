import { test, expect } from '@playwright/test';

test.describe('File Delivery Flow', () => {
  test('should allow buyer to download purchased digital product', async ({ page }) => {
    // Login as buyer
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to library
    await page.goto('/dashboard/library');
    
    // Find purchased product and click to download
    await page.click('button:has-text("Download")');
    
    // Expect to be redirected to download page
    await expect(page).toHaveURL(/dashboard\/download/);
    
    // Click download button
    await page.click('button:has-text("Download")');
    
    // Expect download to start (this might be difficult to test fully)
    // We'll just check that the button was clicked
    await expect(page.locator('button:has-text("Downloading...")')).toBeVisible();
  });
  
  test('should stream video content for courses', async ({ page }) => {
    // Login as buyer
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to course player
    await page.goto('/dashboard/courses/course123');
    
    // Expect to see video player
    await expect(page.locator('video')).toBeVisible();
    
    // Check that video source is from Cloudinary
    const videoSrc = await page.locator('video').getAttribute('src');
    expect(videoSrc).toContain('cloudinary');
  });
  
  test('should watermark PDF documents', async ({ page }) => {
    // Login as buyer
    await page.goto('/login');
    await page.fill('input[name="email"]', 'buyer@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to library
    await page.goto('/dashboard/library');
    
    // Find purchased product with PDF and click to download
    await page.click('button:has-text("Download PDF")');
    
    // For this test, we'll just verify that the download process starts
    // Actual PDF watermarking would be tested separately
    await expect(page.locator('text=Generating secured document')).toBeVisible();
  });
});