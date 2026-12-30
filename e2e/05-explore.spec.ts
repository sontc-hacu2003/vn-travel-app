import { test, expect } from '@playwright/test';

test.describe('Khám phá bản đồ', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/explore');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // Chờ Leaflet khởi tạo
  });

  test('hiển thị container bản đồ', async ({ page }) => {
    // Leaflet tạo ra .leaflet-container khi init
    await expect(page.locator('.map-el').first()).toBeVisible({ timeout: 8000 });
  });

  test('bản đồ có tile layer (Leaflet đã load)', async ({ page }) => {
    await expect(page.locator('.leaflet-container').first()).toBeVisible({ timeout: 10000 });
  });

  test('hiển thị category chips', async ({ page }) => {
    // Category chips dùng class .chip trong .cat-row
    const chips = page.locator('.cat-row .chip');
    await expect(chips.first()).toBeVisible();
  });

  test('có chip được active mặc định', async ({ page }) => {
    // Chip đầu tiên (Tất cả) phải có class active
    await expect(page.locator('.cat-row .chip.active').first()).toBeVisible();
  });

  test('hiển thị danh sách địa điểm', async ({ page }) => {
    // Chờ places load — mock hoặc API (timeout cao hơn vì có thể load từ Overpass)
    await expect(page.locator('app-place-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('place card có tên địa điểm', async ({ page }) => {
    await expect(page.locator('app-place-card').first()).toBeVisible({ timeout: 15000 });
    const text = await page.locator('app-place-card').first().textContent();
    expect(text?.trim().length).toBeGreaterThan(0);
  });

  test('click place card hiển thị detail', async ({ page }) => {
    await expect(page.locator('app-place-card').first()).toBeVisible({ timeout: 15000 });
    await page.locator('app-place-card').first().click();
    // Place detail được show bằng app-place-detail
    await expect(page.locator('app-place-detail').first()).toBeVisible({ timeout: 3000 });
  });

  test('nút Google Maps trong detail có link đúng', async ({ page }) => {
    await expect(page.locator('app-place-card').first()).toBeVisible({ timeout: 15000 });
    await page.locator('app-place-card').first().click();
    await page.waitForSelector('app-place-detail', { state: 'visible' });

    const mapsLink = page.locator('a[href*="maps.google.com"]').first();
    await expect(mapsLink).toBeVisible({ timeout: 3000 });
    const href = await mapsLink.getAttribute('href');
    expect(href).toMatch(/maps\.google\.com/);
  });

  test('click chip lọc category thay đổi active state', async ({ page }) => {
    const chips = page.locator('.cat-row .chip');
    const count = await chips.count();
    if (count > 1) {
      await chips.nth(1).click();
      await page.waitForTimeout(300);
      await expect(chips.nth(1)).toHaveClass(/active/);
    }
  });

  test('nút vị trí hiện tại tồn tại', async ({ page }) => {
    await expect(page.locator('.locate-btn').first()).toBeVisible();
  });

  test('hiển thị header Khám phá', async ({ page }) => {
    await expect(page.locator('h2').filter({ hasText: 'Khám phá' }).first()).toBeVisible();
  });
});
