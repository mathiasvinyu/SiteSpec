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

  test('completes exhaustive authoring across Brief, Research, Structure, Design, Build, and Review with zero raw YAML edits', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-exhaustive-'));
    const studio = await launchStudio(tmpDir, 4186);

    try {
      await page.goto(studio.url);
      await page.locator('[data-field="name"]').fill('Northwind Freight');
      await page.locator('[data-action="create"]').click();
      await expect(page.locator('#tab-project .pj-header h2')).toHaveText('Northwind Freight');

      // 1. Brief: add audience and goal
      await page.locator('[data-field="newAudienceName"]').fill('Fleet Managers');
      await page.locator('[data-field="newAudienceNeeds"]').fill('Guaranteed transit times, Clear pricing');
      await page.locator('[data-action="add-audience"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Audience "Fleet Managers" added');

      await page.locator('[data-field="newGoalName"]').fill('Request freight quote');
      await page.locator('[data-action="add-goal"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Goal "Request freight quote" added');

      // 2. Research: add manual source and finding
      await page.locator('[data-stage="research"]').click();
      await page.locator('[data-field="newSourceTitle"]').fill('Fleet Manager Interviews');
      await page.locator('[data-action="add-source"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research source added');

      await page.locator('[data-field="newFindingStatement"]').fill('Fleet managers verify SLA windows before calling.');
      await page.locator('[data-action="add-finding"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research finding added');

      // 3. Structure: add a Services page, link traceability, and add a Feature Grid section
      await page.locator('[data-stage="structure"]').click();
      await page.locator('[data-field="newPageTitle"]').fill('Services');
      await page.locator('[data-field="newPagePath"]').fill('/services');
      await page.locator('[data-field="newPagePurpose"]').fill('Detail regional freight lanes and guaranteed transit windows.');
      await page.locator('[data-action="add-page"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Added page "Services"');

      const servicesCard = page.locator('[data-structure-page="page-services"]');
      await expect(servicesCard).toBeVisible();
      await servicesCard.locator('[data-link-kind="audience"]').last().click();
      await expect(page.locator('.pj-notice')).toContainText('Updated traceability links');
      await servicesCard.locator('[data-link-kind="goal"]').last().click();
      await expect(page.locator('.pj-notice')).toContainText('Updated traceability links');
      await servicesCard.locator('[data-link-kind="finding"]').last().click();
      await expect(page.locator('.pj-notice')).toContainText('Updated traceability links');

      await servicesCard.locator('[data-add-section-select="page-services"]').selectOption('feature-grid');
      await servicesCard.locator('[data-action="add-section"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Added feature-grid section');

      // 4. Design: customize brand personality and visual density
      await page.locator('[data-stage="design"]').click();
      await page.locator('[data-design-field="personality"]').fill('precise, reliable, industrial');
      await page.locator('[data-design-field="visualDensity"]').selectOption('spacious');
      await page.locator('[data-action="save-design"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Design tokens saved');

      // 5. Build: edit the newly added feature-grid and append a repeatable item
      await page.locator('[data-stage="build"]').click();
      const servicesOutline = page.locator('[data-outline-page="page-services"]');
      await servicesOutline.locator('[data-action="edit-section"]').last().click();
      const editor = page.locator('[data-section-editor]');
      await expect(editor).toBeVisible();
      await editor.locator('[data-action="add-list-item"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Added item to feature items');
      await editor.locator('[data-section-field="props.items.2.title"]').fill('Same-day regional dispatch');
      await editor.locator('[data-action="save-section"]').click();

      // 6. Review: confirm traceability summary shows 100% coverage
      await page.locator('[data-stage="review"]').click();
      await expect(page.locator('[data-review-metric="audiences"]')).toContainText('2 / 2');
      await expect(page.locator('[data-review-metric="goals"]')).toContainText('2 / 2');
      await expect(page.locator('[data-review-metric="findings"]')).toContainText('3 / 3');

      const finalSpec = YAML.parse(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8'));
      const srv = finalSpec.pages.find((p: any) => p.id === 'page-services');
      expect(srv).toBeTruthy();
      expect(srv.sections.find((s: any) => s.componentType === 'feature-grid').props.items[2].title).toBe('Same-day regional dispatch');
      expect(finalSpec.designSystem.brand.personality).toEqual(['precise', 'reliable', 'industrial']);
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('surfaces top-level + New Project modal, switches projects with live 7-stage refresh, and organizes Dev Tools cleanly', async ({ page }) => {
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-novice-'));
    const alphaDir = path.join(rootDir, 'alpha-studio');
    fs.mkdirSync(alphaDir, { recursive: true });
    fs.copyFileSync(REFERENCE_SPEC, path.join(alphaDir, 'sitespec.yaml'));
    const studio = await launchStudio(alphaDir, 4187);

    try {
      await page.goto(studio.url);

      // 1. Top-level + New Project button is immediately visible (not buried in dropdown)
      const newProjBtn = page.locator('#btn-new-project');
      await expect(newProjBtn).toBeVisible();
      await expect(page.locator('#dev-tools-menu')).not.toBeVisible();

      // 2. Open Dev Tools dropdown cleanly
      await page.locator('#btn-dev-tools').click();
      await expect(page.locator('#dev-tools-menu')).toBeVisible();
      await expect(page.locator('#btn-cms-admin')).toBeVisible();

      // 3. Create a brand-new sibling project from the top-level button
      await newProjBtn.click();
      await expect(page.locator('#new-project-modal')).toBeVisible();
      await page.locator('#new-project-name').fill('Harbor Bakery');
      await expect(page.locator('#new-project-folder')).toHaveValue('harbor-bakery');
      await page.locator('#btn-confirm-new-project').click();

      // 4. Studio switches cleanly into Harbor Bakery and refreshes the 7-stage Project screen
      await expect(page.locator('#ws-name')).toHaveText('Harbor Bakery');
      await expect(page.locator('#tab-project .pj-header h2')).toHaveText('Harbor Bakery');
      await expect(page.locator('[data-progress="true"]')).toContainText('0 of 7');
      await expect(page.locator('.pj-stage.pj-done')).toHaveCount(0);
      expect(fs.existsSync(path.join(rootDir, 'harbor-bakery', 'sitespec.yaml'))).toBe(true);

      // 4b. Clicking into a TODO field auto-clears the placeholder so typing works immediately, and audience needs save cleanly
      const nextBox = page.locator('.pj-next [data-field="value"]');
      await nextBox.click();
      await expect(nextBox).toHaveValue('');
      await nextBox.fill('Local morning commuters');
      await page.locator('[data-action="save-edit"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved');

      await nextBox.click();
      await expect(nextBox).toHaveValue('');
      await nextBox.fill('Check daily pastry menu and store hours');
      await page.locator('[data-action="save-edit"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved');
      const bakerySpec = YAML.parse(fs.readFileSync(path.join(rootDir, 'harbor-bakery', 'sitespec.yaml'), 'utf8'));
      expect(bakerySpec.site.audiences[0].needs[0]).toBe('Check daily pastry menu and store hours');

      // 5. Guided stage footer advances cleanly from Brief -> Research
      await page.locator('[data-action="next-stage"]').click();
      await expect(page.locator('[data-stage="research"]')).toHaveClass(/pj-selected/);

      // 6. Author content collections, seed entries, and brand assets on Stage 5 (Build)
      await page.locator('[data-stage="build"]').click();
      await expect(page.locator('[data-section="content-model"]')).toBeVisible();
      await expect(page.locator('[data-section="assets"]')).toBeVisible();

      const quoteBox = page.locator('[data-entry-field="testimonial:testimonial-example:quote"]');
      await quoteBox.click();
      await expect(quoteBox).toHaveValue('');
      await quoteBox.fill('Fresh sourdough every morning without fail.');
      const authorBox = page.locator('[data-entry-field="testimonial:testimonial-example:author"]');
      await authorBox.click();
      await authorBox.fill('Naledi K., Local Regular');
      await page.locator('[data-action="save-seed-entry"][data-entry-key="testimonial:testimonial-example"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved entry');

      await page.locator('[data-field="newCollectionName"]').fill('Pastry');
      await page.locator('[data-action="add-content-type"]').click();
      await expect(page.locator('[data-content-type="pastry"]')).toBeVisible();

      const logoAlt = page.locator('[data-asset-field="asset-logo-primary:altText"]');
      await logoAlt.fill('Harbor Bakery wordmark logo');
      await page.locator('[data-action="save-asset"][data-asset-id="asset-logo-primary"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved asset');

      const bakeryAfterBuild = YAML.parse(fs.readFileSync(path.join(rootDir, 'harbor-bakery', 'sitespec.yaml'), 'utf8'));
      expect(bakeryAfterBuild.contentModel.contentTypes.some((ct: any) => ct.id === 'pastry')).toBe(true);
      expect(bakeryAfterBuild.contentModel.seedEntries.testimonial[0].quote).toBe('Fresh sourdough every morning without fail.');
      expect(bakeryAfterBuild.assets.find((a: any) => a.id === 'asset-logo-primary').altText).toBe('Harbor Bakery wordmark logo');

      // 7. Archive Harbor Bakery via Manage Project modal and confirm Studio switches back to the remaining project
      await page.locator('.workspace-indicator').click();
      await page.locator('#btn-manage-project').click();
      await expect(page.locator('#manage-project-modal')).toBeVisible();
      await expect(page.locator('#btn-delete-project')).toBeDisabled();
      await page.locator('#btn-archive-project').click();
      await expect(page.locator('#tab-project .pj-header h2')).not.toHaveText('Harbor Bakery');
      await expect(page.locator('[data-lifecycle="approved"]')).toBeVisible();
      expect(fs.existsSync(path.join(rootDir, 'harbor-bakery'))).toBe(false);
      expect(fs.existsSync(path.join(rootDir, '.sitespec-archive'))).toBe(true);
    } finally {
      await studio.stop();
      fs.rmSync(rootDir, { recursive: true, force: true });
    }
  });
});
