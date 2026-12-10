import { test, expect } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');
const DIST_CLI = path.join(REPO_ROOT, 'dist/cli/sitespec.js');

async function launchWizardStudio(workspaceDir: string, port: number) {
  const child: ChildProcess = spawn(
    process.execPath,
    [DIST_CLI, 'studio', '--port', String(port), '--dir', workspaceDir],
    { cwd: workspaceDir, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Studio failed to start on port ${port}`)), 12000);
    const onChunk = (buf: Buffer) => {
      if (buf.toString().includes(`localhost:${port}`)) {
        clearTimeout(timer);
        resolve();
      }
    };
    child.stdout?.on('data', onChunk);
    child.stderr?.on('data', onChunk);
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Studio exited early with code ${code}`));
    });
  });

  return {
    url: `http://127.0.0.1:${port}`,
    stop: async () => {
      child.kill('SIGTERM');
      await new Promise<void>((resolve) => child.once('exit', () => resolve()));
    }
  };
}

test.describe('SiteSpec Studio Discovery Wizard Tab E2E', () => {
  test('switches to the Discovery Wizard tab and steps through all 3 stages', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-wizard-'));
    const studio = await launchWizardStudio(tmpDir, 4184);

    try {
      await page.goto(studio.url);
      await expect(page).toHaveTitle(/SiteSpec Studio & Project Hub/);

      // Switch to Discovery Wizard tab
      await page.locator('.tab-btn[data-tab="wizard"]').click();
      await expect(page.locator('#tab-wizard')).toHaveClass(/active/);

      // All 3 stepper nodes are present
      const stepNodes = page.locator('.wizard-step-node');
      await expect(stepNodes).toHaveCount(3);
      await expect(stepNodes.nth(0)).toContainText('Brand & Archetype');
      await expect(stepNodes.nth(1)).toContainText('Design & Palette');
      await expect(stepNodes.nth(2)).toContainText('Capabilities & Launch');

      // Step 1: Brand & Archetype
      await page.fill('#wiz-brand-name', 'Apex Global Logistics');
      await page.fill('#wiz-tagline', 'Next-Generation Autonomous Supply Chains');
      await page.fill('#wiz-email', 'ops@apexlogistics.io');
      await page.click('button:has-text("Next: Aesthetic & Style")');

      // Step 2: Design & Palette
      await expect(page.locator('#wizard-step-2')).toHaveClass(/active/);
      await page.click('button:has-text("Next: Interactive Features")');

      // Step 3: Capabilities & Launch
      await expect(page.locator('#wizard-step-3')).toHaveClass(/active/);
      const launchBtn = page.locator('button:has-text("Synthesize & Launch Site")');
      await expect(launchBtn).toBeVisible();
      await expect(launchBtn).toBeEnabled();
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
