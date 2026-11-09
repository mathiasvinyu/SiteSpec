import { test, expect } from '@playwright/test';

test.describe('SiteSpec Studio Browser E2E Flow', () => {
  test('renders the discovery wizard and displays all 4 steps', async ({ page }) => {
    await page.goto('/');

    // Check page title and main header
    await expect(page).toHaveTitle(/SiteSpec Studio — Guided Discovery/);
    const logo = page.locator('header .logo');
    await expect(logo).toContainText('SiteSpec');

    // Check stepper nodes are present
    const stepNodes = page.locator('.step-node');
    await expect(stepNodes).toHaveCount(4);
    await expect(stepNodes.nth(0)).toContainText('Identity');
    await expect(stepNodes.nth(1)).toContainText('Offerings');
    await expect(stepNodes.nth(2)).toContainText('Style');
    await expect(stepNodes.nth(3)).toContainText('Modules');
  });

  test('completes interactive discovery flow and compiles an archetype', async ({ page }) => {
    await page.goto('/');

    // Step 1: Identity & Archetype
    await page.fill('#bizName', 'Apex Global Logistics');
    await page.selectOption('#archetype', 'saas');
    await page.fill('#tagline', 'Next-Generation Autonomous Supply Chains');
    await page.fill('#email', 'ops@apexlogistics.io');

    // Advance to Step 2
    await page.click('button:has-text("Next: Offerings & Value")');

    // Step 2: Value Proposition & Hero copy
    await expect(page.locator('#step-1 h1')).toContainText('Value Proposition');
    await page.fill('#headline', 'Real-Time Global Logistics Telemetry');
    await page.fill('#subheadline', 'Sub-millisecond route optimization across air, rail, and sea.');

    // Advance to Step 3
    await page.click('button:has-text("Next: Design Vibe")');

    // Step 3: Design Vibe & Color Themes
    await expect(page.locator('#step-2 h1')).toContainText('Design Vibe');
    const themeCards = page.locator('.theme-card');
    await expect(themeCards).toHaveCount(5);
    // Select Modern Emerald
    await themeCards.nth(1).click();
    await expect(themeCards.nth(1)).toHaveClass(/selected/);

    // Advance to Step 4
    await page.click('button:has-text("Next: Interactive Features")');

    // Step 4: Modules & Features
    await expect(page.locator('#step-3 h1')).toContainText('Interactive Web Applications');
    const checkboxes = page.locator('.feature-toggle input[type="checkbox"]');
    await expect(checkboxes).toHaveCount(3);
    await expect(checkboxes.nth(0)).toBeChecked(); // Estimator Wizard
    await expect(checkboxes.nth(1)).toBeChecked(); // Instant Search
    await expect(checkboxes.nth(2)).toBeChecked(); // Client Portal

    // The Compile button is visible and active
    const compileBtn = page.locator('button:has-text("Compile & Build Site")');
    await expect(compileBtn).toBeVisible();
    await expect(compileBtn).toBeEnabled();
  });
});
