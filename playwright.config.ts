import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 1,
  timeout: 15000,
  use: {
    baseURL: 'http://localhost:4200',
    headless: true,
    viewport: { width: 390, height: 844 }, // iPhone 14
    locale: 'vi-VN',
  },
  projects: [{ name: 'chromium', use: { ...devices['iPhone 14'], browserName: 'chromium' } }],
  webServer: {
    command: 'ng serve --port 4200',
    url: 'http://localhost:4200',
    reuseExistingServer: true,
    timeout: 30000,
  },
});
