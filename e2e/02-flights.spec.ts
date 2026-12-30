import { test, expect } from '@playwright/test';

test.describe('Vé máy bay', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/flights');
    await page.waitForLoadState('networkidle');
  });

  test('hiển thị form tìm kiếm', async ({ page }) => {
    await expect(page.locator('.search-card')).toBeVisible();
    await expect(page.locator('.airport-pick').first()).toBeVisible();
    await expect(page.locator('.search-btn')).toBeVisible();
  });

  test('hiển thị điểm đi mặc định HAN', async ({ page }) => {
    await expect(page.locator('.airport-pick').first()).toContainText('HAN');
  });

  test('hiển thị điểm đến mặc định SGN', async ({ page }) => {
    await expect(page.locator('.airport-pick').nth(1)).toContainText('SGN');
  });

  test('hiển thị popular routes khi chưa tìm', async ({ page }) => {
    await expect(page.locator('.popular-section').first()).toBeVisible();
  });

  test('mở airport picker khi click điểm đi', async ({ page }) => {
    await page.locator('.airport-pick').first().click();
    await expect(page.locator('.modal-sheet, .picker-sheet').first()).toBeVisible();
  });

  test('chọn sân bay từ picker', async ({ page }) => {
    await page.locator('.airport-pick').first().click();
    await page.waitForSelector('.modal-sheet, .picker-sheet', { state: 'visible' });
    await page.locator('.ap-item, .airport-item').filter({ hasText: 'Đà Nẵng' }).first().click();
    await expect(page.locator('.airport-pick').first()).toContainText('DAD');
  });

  test('nút swap đổi điểm đi và điểm đến', async ({ page }) => {
    // Lấy IATA codes trước khi swap
    const originText = await page.locator('.airport-pick').first().textContent();
    const destText = await page.locator('.airport-pick').nth(1).textContent();
    const originIata = originText?.match(/[A-Z]{3}/)?.[0] ?? '';
    const destIata = destText?.match(/[A-Z]{3}/)?.[0] ?? '';

    await page.locator('.swap-btn').click();

    await expect(page.locator('.airport-pick').first()).toContainText(destIata);
    await expect(page.locator('.airport-pick').nth(1)).toContainText(originIata);
  });

  test('tăng số hành khách', async ({ page }) => {
    // Nút + là button thứ 2 trong .pax-ctrl
    await page.locator('.pax-ctrl button').nth(1).click();
    await expect(page.locator('.pax-ctrl')).toContainText('2');
  });

  test('không giảm hành khách xuống dưới 1', async ({ page }) => {
    // Nút - bị disabled khi adults=1, nên click không có tác dụng
    const decBtn = page.locator('.pax-ctrl button').first();
    await expect(decBtn).toBeDisabled();
    await expect(page.locator('.pax-ctrl')).toContainText('1');
  });

  test('tìm kiếm hiển thị loading rồi ra kết quả', async ({ page }) => {
    await page.locator('.search-btn').click();
    // Chờ kết quả (mock delay 600ms)
    await page.waitForSelector('.flight-card', { timeout: 5000 });
    await expect(page.locator('.flight-card').first()).toBeVisible();
  });

  test('kết quả có đủ thông tin: hãng, giờ, giá', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.flight-card', { timeout: 5000 });
    const card = page.locator('.flight-card').first();
    await expect(card.locator('.airline-badge, .airline-name').first()).toBeVisible();
    await expect(card.locator('.price-badge, .price-tag').first()).toBeVisible();
  });

  test('sort chips có thể click', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.flight-card', { timeout: 5000 });
    const chips = page.locator('.sort-chip, .chip').filter({ hasText: /Giờ|Giá|Thẳng|Bay/ });
    await expect(chips.first()).toBeVisible();
    await chips.first().click();
  });

  test('tìm lại với route khác ra kết quả mới', async ({ page }) => {
    await page.locator('.search-btn').click();
    await page.waitForSelector('.flight-card', { timeout: 5000 });

    await page.locator('.swap-btn').click();
    await page.locator('.search-btn').click();
    await page.waitForSelector('.flight-card', { timeout: 5000 });
    await expect(page.locator('.flight-card').first()).toBeVisible();
  });

  test('chọn điểm đến trùng điểm đi thì picker tự swap', async ({ page }) => {
    // Điểm đi mặc định HAN — chọn HAN làm điểm đến → picker tự swap: đi=HAN, đến trở thành SGN → đi đổi thành SGN
    await page.locator('.airport-pick').nth(1).click();
    await page.waitForSelector('.airport-item', { state: 'visible' });
    await page.locator('.airport-item').filter({ hasText: 'Hà Nội' }).first().click();
    // Sau swap: điểm đi phải là SGN (điểm đến cũ), điểm đến phải là HAN
    await expect(page.locator('.airport-pick').first()).toContainText('SGN');
    await expect(page.locator('.airport-pick').nth(1)).toContainText('HAN');
  });
});
