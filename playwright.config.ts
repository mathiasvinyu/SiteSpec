import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E configuration for SiteSpec.
 * Each spec starts an isolated Studio server (`node dist/cli/sitespec.js studio`)
 * against a temporary workspace so browser tests never mutate the repository root.
 */
export default defineConfig({
  testDir: './tests/e2e-browser',
  timeout: 45000,
  expect: {
    timeout: 8000
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
