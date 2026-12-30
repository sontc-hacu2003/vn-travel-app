import { test, expect } from '@playwright/test';

test.describe('Trip Planner', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/planner');
    await page.evaluate(() => localStorage.removeItem('vn_trips'));
    await page.reload();
    await page.waitForLoadState('networkidle');
  });

  test('hiển thị empty state khi chưa có trip', async ({ page }) => {
    // Planner dùng class .empty-state khi chưa có trip
    await expect(page.locator('.empty-state').first()).toBeVisible();
  });

  test('nút tạo chuyến đi mở modal', async ({ page }) => {
    // Button "Tạo chuyến đi" ở trong empty-state
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await expect(page.locator('.modal-sheet').first()).toBeVisible();
  });

  test('tạo trip mới thành công', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });

    // Nhập tên trip
    await page.locator('.modal-sheet .form-input').nth(0).fill('Hà Nội - Đà Nẵng');
    // Nhập điểm đến
    await page.locator('.modal-sheet .form-input').nth(1).fill('Đà Nẵng');

    const today = new Date();
    const start = today.toISOString().split('T')[0];
    today.setDate(today.getDate() + 3);
    const end = today.toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(start);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(end);

    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });
    await expect(page.locator('.trip-card').filter({ hasText: 'Hà Nội - Đà Nẵng' })).toBeVisible();
  });

  test('trip card hiển thị tên và điểm đến', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Trip Test');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Đà Lạt');
    const today = new Date().toISOString().split('T')[0];
    const end = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(end);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });

    const card = page.locator('.trip-card').first();
    await expect(card).toContainText('Trip Test');
    await expect(card).toContainText('Đà Lạt');
  });

  test('click trip card mở detail view', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Trip Detail Test');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Hội An');
    const today = new Date().toISOString().split('T')[0];
    const end = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(end);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });

    await page.locator('.trip-card').first().click();
    await expect(page.locator('.day-tabs').first()).toBeVisible({ timeout: 3000 });
  });

  test('detail view có day tabs', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Multi Day Trip');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Nha Trang');
    const today = new Date().toISOString().split('T')[0];
    const end = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(end);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });
    await page.locator('.trip-card').first().click();

    await page.waitForSelector('.day-tabs', { timeout: 3000 });
    const tabs = page.locator('.day-tab');
    await expect(tabs.first()).toBeVisible();
    expect(await tabs.count()).toBeGreaterThan(0);
  });

  test('thêm hoạt động vào ngày', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Trip Add Item');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Đà Nẵng');
    const today = new Date().toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(today);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });
    await page.locator('.trip-card').first().click();
    await page.waitForSelector('.day-tabs', { timeout: 3000 });

    // Nút thêm trong detail view
    await page.locator('.add-btn-sm').click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    // Input tiêu đề hoạt động
    await page.locator('.modal-sheet .form-input').first().fill('Thăm Bà Nà Hills');
    await page.locator('.modal-sheet button:has-text("Thêm")').click();

    await expect(page.locator('text=Thăm Bà Nà Hills').first()).toBeVisible();
  });

  test('nút back từ detail về list', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Back Test');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Huế');
    const today = new Date().toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(today);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });
    await page.locator('.trip-card').first().click();
    await page.waitForSelector('.day-tabs', { timeout: 3000 });

    await page.locator('.back-btn').click();
    await expect(page.locator('.trip-card').first()).toBeVisible();
  });

  test('xóa trip', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Trip Xóa');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Cần Thơ');
    const today = new Date().toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(today);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });

    page.on('dialog', d => d.accept());
    await page.locator('.delete-btn').first().click();
    await page.waitForTimeout(500);
    await expect(page.locator('.empty-state').first()).toBeVisible();
  });

  test('trip được lưu sau khi reload', async ({ page }) => {
    await page.locator('button:has-text("Tạo chuyến đi")').first().click();
    await page.waitForSelector('.modal-sheet', { state: 'visible' });
    await page.locator('.modal-sheet .form-input').nth(0).fill('Persistent Trip');
    await page.locator('.modal-sheet .form-input').nth(1).fill('Phú Quốc');
    const today = new Date().toISOString().split('T')[0];
    await page.locator('.modal-sheet input[type="date"]').nth(0).fill(today);
    await page.locator('.modal-sheet input[type="date"]').nth(1).fill(today);
    await page.locator('.modal-sheet button:has-text("Tạo chuyến đi")').click();
    await page.waitForSelector('.trip-card', { timeout: 3000 });

    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.trip-card').filter({ hasText: 'Persistent Trip' })).toBeVisible();
  });
});
