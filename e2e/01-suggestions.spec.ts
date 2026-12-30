import { test, expect } from '@playwright/test';

test.describe('Trang chủ — Gợi ý tỉnh thành', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('hiển thị header và search bar', async ({ page }) => {
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.search-bar input')).toBeVisible();
  });

  test('hiển thị 5 featured provinces', async ({ page }) => {
    const cards = page.locator('.featured-card');
    await expect(cards).toHaveCount(5);
  });

  test('hiển thị 4 chip lọc vùng miền', async ({ page }) => {
    const chips = page.locator('.chip');
    await expect(chips).toHaveCount(4);
    await expect(chips.nth(0)).toContainText('Tất cả');
    await expect(chips.nth(1)).toContainText('Miền Bắc');
    await expect(chips.nth(2)).toContainText('Miền Trung');
    await expect(chips.nth(3)).toContainText('Miền Nam');
  });

  test('lọc theo Miền Bắc chỉ hiện tỉnh Miền Bắc', async ({ page }) => {
    await page.locator('.chip').filter({ hasText: 'Miền Bắc' }).click();
    const cards = page.locator('.province-card');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    // Spot check: Hà Nội phải có
    await expect(cards.filter({ hasText: 'Hà Nội' }).first()).toBeVisible();
  });

  test('lọc theo Miền Nam không hiện tỉnh Miền Bắc', async ({ page }) => {
    await page.locator('.chip').filter({ hasText: 'Miền Nam' }).click();
    const hanoiCards = page.locator('.province-card').filter({ hasText: 'Hà Nội' });
    await expect(hanoiCards).toHaveCount(0);
  });

  test('click tỉnh thành mở province detail', async ({ page }) => {
    await page.locator('.province-card').first().click();
    await expect(page).toHaveURL(/\/suggestions\/.+/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('click featured card mở province detail', async ({ page }) => {
    await page.locator('.featured-card').first().click();
    await expect(page).toHaveURL(/\/suggestions\/.+/);
  });

  test('bottom nav hiển thị đủ 5 tab', async ({ page }) => {
    const navItems = page.locator('.nav-item');
    await expect(navItems).toHaveCount(5);
  });
});

test.describe('Province Detail', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/suggestions/ha-noi');
    await page.waitForLoadState('networkidle');
  });

  test('hiển thị tên tỉnh trong h1', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Hà Nội');
  });

  test('hiển thị highlights tags', async ({ page }) => {
    const tags = page.locator('.tag');
    await expect(tags.first()).toBeVisible();
  });

  test('hiển thị cuisine list', async ({ page }) => {
    const items = page.locator('.cuisine-item');
    await expect(items.first()).toBeVisible();
  });

  test('hiển thị tips list', async ({ page }) => {
    const tips = page.locator('.tip-item');
    await expect(tips.first()).toBeVisible();
  });

  test('nút Khám phá trên bản đồ dẫn đến /explore', async ({ page }) => {
    await page.locator('text=Khám phá trên bản đồ').click();
    await expect(page).toHaveURL(/\/explore/);
  });

  test('nút back quay về trang chủ', async ({ page }) => {
    await page.locator('.back-btn').click();
    await expect(page).toHaveURL('/');
  });

  test('slug không hợp lệ hiện not-found', async ({ page }) => {
    await page.goto('/suggestions/khong-co-tinh-nay');
    await expect(page.locator('.not-found')).toBeVisible();
  });
});
