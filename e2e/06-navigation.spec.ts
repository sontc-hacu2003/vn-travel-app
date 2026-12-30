import { test, expect } from '@playwright/test';

test.describe('Bottom Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('bottom nav có đúng 5 tab', async ({ page }) => {
    await expect(page.locator('.nav-item')).toHaveCount(5);
  });

  test('tab đầu tiên (Gợi ý) dẫn đến /', async ({ page }) => {
    await page.locator('.nav-item').nth(0).click();
    await expect(page).toHaveURL('/');
  });

  test('tab Vé máy bay dẫn đến /flights', async ({ page }) => {
    await page.locator('.nav-item').nth(1).click();
    await expect(page).toHaveURL('/flights');
    await expect(page.locator('.search-card')).toBeVisible();
  });

  test('tab Xe khách dẫn đến /buses', async ({ page }) => {
    await page.locator('.nav-item').nth(2).click();
    await expect(page).toHaveURL('/buses');
    await expect(page.locator('.search-card, .search-form').first()).toBeVisible();
  });

  test('tab Lịch trình dẫn đến /planner', async ({ page }) => {
    // Order: 0=Home, 1=Flights, 2=Buses, 3=Planner, 4=Explore
    await page.locator('.nav-item').nth(3).click();
    await expect(page).toHaveURL('/planner');
  });

  test('tab Địa điểm dẫn đến /explore', async ({ page }) => {
    // Order: 0=Home, 1=Flights, 2=Buses, 3=Planner, 4=Explore
    await page.locator('.nav-item').nth(4).click();
    await expect(page).toHaveURL('/explore');
    await expect(page.locator('.map-el').first()).toBeVisible({ timeout: 8000 });
  });

  test('tab active được highlight khi ở trang đó', async ({ page }) => {
    await expect(page.locator('.nav-item.active, .nav-item--active').first()).toBeVisible();
  });

  test('tab flights active khi ở /flights', async ({ page }) => {
    await page.goto('/flights');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.nav-item.active, .nav-item--active').first()).toBeVisible();
  });

  test('tab planner active khi ở /planner', async ({ page }) => {
    await page.goto('/planner');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.nav-item.active, .nav-item--active').first()).toBeVisible();
  });

  test('điều hướng về home từ flights', async ({ page }) => {
    await page.goto('/flights');
    await page.waitForLoadState('networkidle');
    await page.locator('.nav-item').nth(0).click();
    await expect(page).toHaveURL('/');
  });

  test('điều hướng qua lại không bị crash', async ({ page }) => {
    const routes = ['/flights', '/buses', '/planner', '/'];
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('app-root')).toBeVisible();
    }
  });

  test('URL không hợp lệ redirect về /', async ({ page }) => {
    await page.goto('/not-a-real-page');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/');
  });
});
