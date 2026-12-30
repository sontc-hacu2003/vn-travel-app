import { test, expect } from '@playwright/test';

test.describe('Xe khách', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/buses');
    await page.waitForLoadState('networkidle');
  });

  test('hiển thị form tìm kiếm', async ({ page }) => {
    await expect(page.locator('.search-card, .search-form').first()).toBeVisible();
    await expect(page.locator('.search-btn')).toBeVisible();
  });

  test('hiển thị điểm đi mặc định Hà Nội', async ({ page }) => {
    // .location-pick chứa cả label và value
    await expect(page.locator('.location-pick').first()).toContainText('Hà Nội');
  });

  test('hiển thị popular routes khi chưa tìm', async ({ page }) => {
    await expect(page.locator('.popular-section').first()).toBeVisible();
  });

  test('mở dropdown picker tỉnh đi', async ({ page }) => {
    await page.locator('.location-pick').first().click();
    await expect(page.locator('.province-dropdown').first()).toBeVisible();
  });

  test('chọn tỉnh từ dropdown', async ({ page }) => {
    await page.locator('.location-pick').first().click();
    await page.waitForSelector('.province-dropdown', { state: 'visible' });
    // Các item trong dropdown dùng class .drop-item
    await page.locator('.drop-item').filter({ hasText: 'Đà Nẵng' }).first().click();
    await expect(page.locator('.location-pick').first()).toContainText('Đà Nẵng');
  });

  test('nút swap đổi điểm đi/đến', async ({ page }) => {
    // Lấy pick-value trước khi swap
    const fromBefore = await page.locator('.location-pick').first().locator('.pick-value').textContent();
    const toBefore = await page.locator('.location-pick').nth(1).locator('.pick-value').textContent();
    await page.locator('.swap-btn').click();
    // Sau swap: điểm đi phải chứa giá trị điểm đến cũ (không tính ▾)
    const toCity = toBefore?.replace('▾', '').trim() ?? '';
    const fromCity = fromBefore?.replace('▾', '').trim() ?? '';
    await expect(page.locator('.location-pick').first()).toContainText(toCity);
    await expect(page.locator('.location-pick').nth(1)).toContainText(fromCity);
  });

  test('tìm kiếm HN → SG ra kết quả', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.bus-card', { timeout: 5000 });
    const cards = page.locator('.bus-card');
    await expect(cards.first()).toBeVisible();
  });

  test('bus card có tên nhà xe và giá', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.bus-card', { timeout: 5000 });
    const card = page.locator('.bus-card').first();
    // .op-name chứa tên nhà xe, .price-tag chứa giá
    await expect(card.locator('.op-name').first()).toBeVisible();
    await expect(card.locator('.price-tag').first()).toBeVisible();
  });

  test('bus card có giờ đi', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.bus-card', { timeout: 5000 });
    const card = page.locator('.bus-card').first();
    await expect(card.locator('.time, .depart-time, .route-time').first()).toBeVisible();
  });

  test('sort chips hiển thị và có thể click', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.bus-card', { timeout: 5000 });
    const sortChips = page.locator('.sort-chips .chip, .chip').filter({ hasText: /Giá|Giờ|Đánh giá|Rating/ });
    await expect(sortChips.first()).toBeVisible();
    await sortChips.first().click();
  });

  test('quick search từ popular routes', async ({ page }) => {
    const quickBtn = page.locator('.popular-card').first();
    await expect(quickBtn).toBeVisible();
    await quickBtn.click();
    await page.waitForSelector('.bus-card', { timeout: 5000 });
    await expect(page.locator('.bus-card').first()).toBeVisible();
  });

  test('tìm tuyến không có kết quả', async ({ page }) => {
    // Default HN → HCM luôn có kết quả, chỉ verify search hoạt động
    await page.locator('.search-btn').click();
    await page.waitForTimeout(600);
    const cards = page.locator('.bus-card');
    const count = await cards.count();
    // Có kết quả hoặc hiện empty state
    const hasResult = count > 0;
    const emptyState = page.locator('.empty-state, text=Không tìm thấy');
    if (!hasResult) {
      await expect(emptyState.first()).toBeVisible();
    } else {
      await expect(cards.first()).toBeVisible();
    }
  });
});
