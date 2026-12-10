import { test, expect } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import YAML from 'yaml';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');
const DIST_CLI = path.join(REPO_ROOT, 'dist/cli/sitespec.js');
const REFERENCE_SPEC = path.join(REPO_ROOT, 'fixtures/reference-project/sitespec.yaml');

interface RunningStudio {
  url: string;
  dir: string;
  stop: () => Promise<void>;
}

async function launchStudio(workspaceDir: string, port: number): Promise<RunningStudio> {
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
    dir: workspaceDir,
    stop: async () => {
      child.kill('SIGTERM');
      await new Promise<void>((resolve) => child.once('exit', () => resolve()));
    }
  };
}

test.describe('SiteSpec Studio Project & Click-to-Edit Browser E2E', () => {
  test('creates a research-first project from an empty workspace and saves a Next Step edit', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-create-'));
    const studio = await launchStudio(tmpDir, 4181);

    try {
      await page.goto(studio.url);
      await expect(page).toHaveTitle(/SiteSpec Studio/);

      // Empty workspace prompts to create a project
      await expect(page.locator('#tab-project h2')).toHaveText('Start a new project');
      await page.locator('[data-field="name"]').fill('Playwright Research Co');
      await page.locator('[data-action="create"]').click();

      // 7-stage rail and draft header appear
      await expect(page.locator('#tab-project .pj-header h2')).toHaveText('Playwright Research Co');
      await expect(page.locator('[data-lifecycle="draft"]')).toHaveText('Draft');
      await expect(page.locator('.pj-rail [data-stage]')).toHaveCount(7);

      // Next Step card offers an inline edit; saving persists to sitespec.yaml
      const nextBox = page.locator('.pj-next [data-field="value"]');
      await expect(nextBox).toBeVisible();
      const targetPathText = await page.locator('.pj-next .pj-path').textContent();
      await nextBox.fill('Playwright-verified tagline for real users');
      await page.locator('[data-action="save-edit"]').click();

      // Wait until the Next Step card moves on to the next field
      await expect(page.locator('.pj-next .pj-path')).not.toHaveText(targetPathText || '');

      const specOnDisk = fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8');
      expect(specOnDisk).toContain('Playwright-verified tagline for real users');
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('click-to-edit opens the real section editor and protects approved specs with confirmation before revoking approval', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-edit-'));
    fs.copyFileSync(REFERENCE_SPEC, path.join(tmpDir, 'sitespec.yaml'));
    const studio = await launchStudio(tmpDir, 4182);

    try {
      await page.goto(studio.url);

      // Starts approved
      await expect(page.locator('[data-lifecycle="approved"]')).toContainText('Approved by');

      // Simulate a click inside the live preview forwarded through postMessage
      await page.evaluate(() => {
        window.postMessage(
          {
            source: 'sitespec:canvas',
            type: 'sitespec:canvas:select',
            payload: { node: { id: 'sec-home-hero', type: 'hero-banner', pageSlug: 'home', path: ['pages', 0, 'sections', 0] } }
          },
          '*'
        );
      });

      const editor = page.locator('[data-section-editor="sec-home-hero"]');
      await expect(editor).toBeVisible();
      const headlineField = editor.locator('[data-section-field="props.headline"]');
      await expect(headlineField).toBeVisible();
      const originalHeadline = await headlineField.inputValue();
      expect(originalHeadline.length).toBeGreaterThan(5);

      await headlineField.fill('Updated hero headline from Playwright click-to-edit');

      // 1. Dismissing the approval-revocation confirm dialog leaves the spec approved and unchanged
      const [firstDialog] = await Promise.all([
        page.waitForEvent('dialog'),
        editor.locator('[data-action="save-section"]').click()
      ]);
      expect(firstDialog.message()).toContain('approved');
      await firstDialog.dismiss();
      await expect(editor.locator('[data-action="save-section"]')).toBeEnabled();
      await expect(page.locator('[data-lifecycle="approved"]')).toBeVisible();
      expect(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8')).not.toContain('Updated hero headline from Playwright click-to-edit');

      // 2. Accepting the confirm dialog saves the edit and withdraws approval to Draft
      const [secondDialog] = await Promise.all([
        page.waitForEvent('dialog'),
        editor.locator('[data-action="save-section"]').click()
      ]);
      expect(secondDialog.message()).toContain('approved');
      await secondDialog.accept();

      await expect(page.locator('[data-lifecycle="draft"]')).toHaveText('Draft');
      const updatedSpec = YAML.parse(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8'));
      expect(updatedSpec.metadata.status).toBe('draft');
      expect(updatedSpec.metadata.approval).toBeUndefined();
      expect(updatedSpec.pages[0].sections[0].props.headline).toBe('Updated hero headline from Playwright click-to-edit');
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('publishes an approved site and prepares a truthful local release bundle', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-publish-'));
    fs.copyFileSync(REFERENCE_SPEC, path.join(tmpDir, 'sitespec.yaml'));
    const studio = await launchStudio(tmpDir, 4183);

    try {
      await page.goto(studio.url);
      await expect(page.locator('[data-lifecycle="approved"]')).toBeVisible();

      // 1. Publish stage in Project tab builds the real Astro site
      await page.locator('[data-stage="publish"]').click();
      const genBtn = page.locator('[data-action="generate"]');
      await expect(genBtn).toBeEnabled();
      await genBtn.click();

      await expect(page.locator('.pj-notice')).toContainText('Approved site built');
      expect(fs.existsSync(path.join(tmpDir, 'site', 'astro.config.mjs'))).toBe(true);

      // 2. Release & Edge Config tab runs real preflight and prepares a local bundle truthfully
      await page.locator('.tab-btn[data-tab="deploy"]').click();
      await page.locator('button:has-text("Run Pre-Flight Audit")').click();
      await expect(page.locator('#audit-summary-pill')).toContainText('Ready to Package');

      const bundleBtn = page.locator('#btn-deploy-action');
      await expect(bundleBtn).toBeEnabled();
      await bundleBtn.click();

      await expect(page.locator('#deploy-terminal-logs')).toContainText('Local release bundle is prepared');
      await expect(page.locator('#deploy-terminal-logs')).not.toContainText('RELEASE LIVE AT');
      expect(fs.existsSync(path.join(tmpDir, 'dist', 'astro.config.mjs'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, 'wrangler.toml'))).toBe(true);
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('authors design tokens and reorders page sections directly in the Project tab', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-author-'));
    const studio = await launchStudio(tmpDir, 4185);

    try {
      await page.goto(studio.url);
      await page.locator('[data-field="name"]').fill('Authoring Flow Co');
      await page.locator('[data-action="create"]').click();
      await expect(page.locator('#tab-project .pj-header h2')).toHaveText('Authoring Flow Co');

      // 1. Design stage: update primary colour and heading font
      await page.locator('[data-stage="design"]').click();
      await expect(page.locator('[data-section="design-tokens"]')).toBeVisible();
      await page.locator('[data-design-field="actionPrimary"]').fill('#1e3a8a');
      await page.locator('[data-design-field="headingFont"]').fill('Space Grotesk');
      await page.locator('[data-action="save-design"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Design tokens saved');

      const afterDesign = YAML.parse(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8'));
      expect(afterDesign.designSystem.colors.semantic.light.actionPrimary).toBe('#1e3a8a');
      expect(afterDesign.designSystem.colors.semantic.light.textOnBrand).toBe('#ffffff');
      expect(afterDesign.designSystem.typography.fontFamilies.heading.name).toBe('Space Grotesk');

      // 2. Build stage: reorder home page sections via the outline
      await page.locator('[data-stage="build"]').click();
      await expect(page.locator('[data-section="pages-outline"]')).toBeVisible();
      const firstId = afterDesign.pages[0].sections[0].id;
      const secondId = afterDesign.pages[0].sections[1].id;

      await page.locator(`[data-action="move-down"][data-section-id="${firstId}"]`).click();
      await expect(page.locator('.pj-notice')).toContainText('Section order updated');

      const afterMove = YAML.parse(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8'));
      expect(afterMove.pages[0].sections[0].id).toBe(secondId);
      expect(afterMove.pages[0].sections[1].id).toBe(firstId);
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
