import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E configuration for SiteSpec.
 * Validates Studio UI discovery flows, live preview server, and generated client experiences.
 */
export default defineConfig({
  testDir: './tests/e2e-browser',
  timeout: 30000,
  expect: {
    timeout: 5000
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: 'node ./dist/cli/sitespec.js studio --port 4173',
    port: 4173,
    reuseExistingServer: !process.env.CI,
    timeout: 15000
  }
});

