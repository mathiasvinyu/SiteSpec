import { test, expect } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import YAML from 'yaml';
import { startStudioServer } from '../../src/studio/server.js';
import { initializeSiteSpec } from '../../src/cli/init-command.js';
import type { LlmProvider, LlmRequest } from '../../src/ai/llm-provider.js';
import type { OrchestratorStatusResponse } from '../../src/studio/types.js';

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
  test('starts the stopped CMS when the web server is already running and displays both service states', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-server-status-'));
    const studio = await launchStudio(tmpDir, 4186);
    let status: OrchestratorStatusResponse = {
      workspaceDir: tmpDir,
      projectName: 'Server Status Test',
      web: { target: 'web', state: 'stopped', port: 4321, url: 'http://localhost:4321', recentLogs: [] },
      cms: { target: 'cms', state: 'stopped', port: 3000, url: 'http://localhost:3000/admin', recentLogs: [] }
    };
    const requests: Array<{ path: string; target: string }> = [];

    try {
      await page.route('**/api/orchestrator/status', (route) => route.fulfill({ json: status }));
      await page.route(/\/api\/orchestrator\/(start|stop)$/, async (route) => {
        const path = new URL(route.request().url()).pathname;
        const body = route.request().postDataJSON();
        requests.push({ path, target: body.target });
        if (path.endsWith('/start')) {
          status = {
            ...status,
            web: { ...status.web, state: 'running' },
            cms: { ...status.cms, state: 'running' }
          };
        }
        await route.fulfill({ json: { success: true, status } });
      });

      await page.goto(studio.url);
      await page.evaluate(() => {
        (window as any).setStudioStartScreenMode(false);
        return (window as any).fetchStatus();
      });
      const startButton = page.locator('#btn-toggle-servers');
      await expect(startButton).toHaveText('▶ Start Servers');

      status = {
        ...status,
        web: { ...status.web, state: 'running' }
      };
      await page.evaluate(() => (window as any).fetchStatus());
      await expect(startButton).toContainText(/Web running/i);
      await expect(startButton).toContainText(/Start CMS/i);

      await startButton.click();
      await expect.poll(() => requests.length).toBe(1);
      expect(requests[0]).toEqual({ path: '/api/orchestrator/start', target: 'cms' });

      await expect(startButton).toContainText(/Web.*CMS.*running/i);
      await expect(page.locator('#pill-web')).toHaveClass(/status-running/);
      await expect(page.locator('#pill-cms')).toHaveClass(/status-running/);
      await expect(page.locator('#cms-state')).toHaveText('running');
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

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
      await page.goto(`${studio.url}/?view=project`);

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

      // Ensure zero browser-native alert/confirm dialogs are triggered
      let nativeDialogFired = false;
      page.on('dialog', (d) => {
        nativeDialogFired = true;
        void d.dismiss();
      });

      // 1. Cancelling the design-system approval-revocation dialog leaves the spec approved and unchanged
      await editor.locator('[data-action="save-section"]').click();
      const confirmModal = page.locator('#studio-confirm-modal');
      await expect(confirmModal).toBeVisible();
      await expect(confirmModal.locator('[role="alertdialog"]')).toBeVisible();
      await expect(page.locator('#studio-confirm-message')).toContainText('approved');
      await page.locator('#btn-studio-confirm-cancel').click();
      await expect(confirmModal).not.toBeVisible();
      await expect(editor.locator('[data-action="save-section"]')).toBeEnabled();
      await expect(page.locator('[data-lifecycle="approved"]')).toBeVisible();
      expect(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8')).not.toContain('Updated hero headline from Playwright click-to-edit');

      // 2. Confirming via the design-system dialog saves the edit and withdraws approval to Draft
      await editor.locator('[data-action="save-section"]').click();
      await expect(confirmModal).toBeVisible();
      await page.locator('#btn-studio-confirm-ok').click();
      await expect(confirmModal).not.toBeVisible();
      expect(nativeDialogFired).toBe(false);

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
      await page.goto(`${studio.url}/?view=project`);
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

      // 1. Brief: expand collapsible add-audience and add-goal forms
      await page.locator('[data-action="toggle-add-audience"]').click();
      await page.locator('[data-field="newAudienceName"]').fill('Fleet Managers');
      await page.locator('[data-field="newAudienceNeeds"]').fill('Guaranteed transit times, Clear pricing');
      await page.locator('[data-action="add-audience"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Audience "Fleet Managers" added');

      await page.locator('[data-action="toggle-add-goal"]').click();
      await page.locator('[data-field="newGoalName"]').fill('Request freight quote');
      await page.locator('[data-action="add-goal"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Goal "Request freight quote" added');

      // 2. Research: expand collapsible add-source and add-finding forms
      await page.locator('[data-stage="research"]').click();
      await page.locator('[data-action="toggle-add-source"]').click();
      await page.locator('[data-field="newSourceTitle"]').fill('Fleet Manager Interviews');
      await page.locator('[data-action="add-source"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research source added');

      await page.locator('[data-action="toggle-add-finding"]').click();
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

      // 1. Header stays uncluttered (no duplicate New Project button next to Project switcher); Dev Tools stays closed
      await expect(page.locator('#btn-new-project')).toHaveCount(0);
      await expect(page.locator('#dev-tools-menu')).not.toBeVisible();

      // 2. Open Dev Tools dropdown cleanly
      await page.locator('#btn-dev-tools').click();
      await expect(page.locator('#dev-tools-menu')).toBeVisible();
      await expect(page.locator('#btn-cms-admin')).toBeVisible();

      // 3. Create a brand-new sibling project via the Project Switcher's New Project action
      await page.locator('.workspace-indicator').click();
      await page.locator('#btn-switcher-new-project').click();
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

  test('walks a brand-new blank project end-to-end from 0 of 7 to 7 of 7 Approved & Published purely in Studio stage editors (044 dogfooding)', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-dogfood-'));
    const studio = await launchStudio(tmpDir, 4188);

    try {
      await page.goto(studio.url);

      // Start fresh blank project
      await page.locator('[data-field="name"]').fill('Ninas Eatery');
      await page.locator('[data-action="create"]').click();
      await expect(page.locator('[data-progress="true"]')).toContainText('0 of 7');

      // --- Stage 1: Brief ---
      await page.locator('[data-brief-field="legalName"]').fill('Ninas Eatery (Pty) Ltd');
      await page.locator('[data-brief-field="tagline"]').fill('Specialty coffee, artisan pastries, and modern plates in Sandton.');
      await page.locator('[data-brief-field="industry"]').fill('Hospitality & Cafe');
      await page.locator('[data-brief-field="primaryEmail"]').fill('hello@ninaseatery.example.com');
      await page.locator('[data-brief-field="authorName"]').fill('Nina M.');
      await page.locator('[data-brief-field="brandVoiceTone"]').fill('warm, welcoming, craft-focused');
      await page.locator('[data-brief-field="projectDescription"]').fill('Public website for Ninas Eatery in Sandton Mall.');
      await page.locator('[data-brief-field="defaultSeoDescription"]').fill('Visit Ninas Eatery in Sandton Mall for specialty coffee, fresh pastries, and modern seasonal lunches every day.');
      await page.locator('[data-brief-field="summary"]').fill('Ninas Eatery is a modern cafe in Sandton Mall serving single-origin coffee, house-baked pastries, and light seasonal plates.');
      await page.locator('[data-brief-field="valueProposition"]').fill('Freshly roasted coffee and small-batch sweet treats served fast in a calm space right inside Sandton Mall.');
      await page.locator('[data-brief-field="brandVoiceGuidelines"]').fill('Use warm, concrete language about ingredients and opening times.');
      await page.locator('[data-action="save-brief-profile"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Brief profile saved');

      await page.locator('[data-audience-name="primary-audience"]').fill('Sandton mall shoppers and nearby office professionals');
      await page.locator('[data-audience-needs="primary-audience"]').fill('Check today’s coffee and pastry menu, Find opening hours and mall entrance');
      await page.locator('[data-action="save-audience"][data-id="primary-audience"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Audience saved');

      await page.locator('[data-goal-name="primary-conversion"]').fill('Drive daily foot traffic and group table bookings');
      await page.locator('[data-action="save-goal"][data-id="primary-conversion"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Goal saved');

      await expect(page.locator('[data-stage="brief"]')).toHaveClass(/pj-done/);

      // --- Stage 2: Research ---
      await page.locator('[data-stage="research"]').click();
      await page.locator('[data-source-title="stakeholder-kickoff"]').fill('Owner kickoff interview');
      await page.locator('[data-source-participants="stakeholder-kickoff"]').fill('Nina M. (Owner) and Head Barista');
      await page.locator('[data-source-notes="stakeholder-kickoff"]').fill('Guests ask most often about pastry availability and exact mall level.');
      await page.locator('[data-action="save-source"][data-id="stakeholder-kickoff"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research source saved');

      await page.locator('[data-source-title="competitor-scan"]').fill('Sandton cafe competitor walk');
      await page.locator('[data-source-notes="competitor-scan"]').fill('Most local cafes hide menus inside slow PDFs.');
      await page.locator('[data-action="save-source"][data-id="competitor-scan"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research source saved');

      await page.locator('[data-finding-statement="finding-primary-need"]').fill('Busy office workers want to scan the coffee and pastry menu in under 15 seconds.');
      await page.locator('[data-finding-implication="finding-primary-need"]').fill('Put a fast HTML menu and daily highlights front and center.');
      await page.locator('[data-action="save-finding"][data-id="finding-primary-need"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research finding saved');

      await page.locator('[data-finding-statement="finding-conversion-path"]').fill('First-time visitors need clear directions inside Sandton Mall and same-day booking contact.');
      await page.locator('[data-finding-implication="finding-conversion-path"]').fill('Keep location, hours, and booking details one click from every page.');
      await page.locator('[data-action="save-finding"][data-id="finding-conversion-path"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Research finding saved');

      await expect(page.locator('[data-stage="research"]')).toHaveClass(/pj-done/);

      // --- Stage 3: Structure ---
      await page.locator('[data-stage="structure"]').click();
      await page.locator('[data-field="iaRationale"]').fill('Home introduces the cafe promise, Menu showcases coffee and pastries, Contact gives directions and booking.');
      await page.locator('[data-action="save-ia-rationale"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Information architecture rationale saved');

      await page.locator('[data-page-purpose="page-home"]').fill('Introduce Ninas Eatery, signature coffee and pastries, and invite a visit.');
      await page.locator('[data-page-rationale="page-home"]').fill('Directly answers the 15-second menu and location scanning finding.');
      await page.locator('[data-action="save-page-meta"][data-page-id="page-home"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Page details saved');

      await page.locator('[data-page-purpose="page-contact"]').fill('Provide Sandton Mall directions, opening hours, and table enquiries.');
      await page.locator('[data-page-rationale="page-contact"]').fill('Supports the conversion finding by removing location friction.');
      await page.locator('[data-action="save-page-meta"][data-page-id="page-contact"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Page details saved');

      await page.locator('[data-field="newPageTitle"]').fill('Menu');
      await page.locator('[data-field="newPagePath"]').fill('/menu');
      await page.locator('[data-field="newPagePurpose"]').fill('Show daily coffee roasts, pastries, and seasonal bistro plates.');
      await page.locator('[data-field="newPageRationale"]').fill('Answers the fast-menu scanning finding without PDFs.');
      await page.locator('[data-action="add-page"]').click();
      await expect(page.locator('[data-structure-page="page-menu"]')).toBeVisible();
      await page.locator('[data-link-kind="audience"][data-link-page="page-menu"][data-link-id="primary-audience"]').click();

      await expect(page.locator('[data-stage="structure"]')).toHaveClass(/pj-done/);

      // --- Stage 4: Design ---
      await page.locator('[data-stage="design"]').click();
      await page.locator('[data-design-field="actionPrimary"]').fill('#14532d');
      await page.locator('[data-design-field="visualDensity"]').selectOption('spacious');
      await page.locator('[data-action="save-design"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Design tokens saved');
      await expect(page.locator('[data-stage="design"]')).toHaveClass(/pj-done/);

      // --- Stage 5: Build ---
      await page.locator('[data-stage="build"]').click();

      // Update per-page SEO descriptions (50–160 chars)
      await page.locator('[data-page-seo-desc="page-home"]').fill('Visit Ninas Eatery in Sandton Mall for specialty coffee, house-baked sweet treats, and welcoming daily dining.');
      await page.locator('[data-action="save-page-seo"][data-page-id="page-home"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved SEO metadata');

      await page.locator('[data-page-seo-desc="page-contact"]').fill('Find Ninas Eatery in Sandton Mall, view daily opening hours, or book a table for coffee and pastries today.');
      await page.locator('[data-action="save-page-seo"][data-page-id="page-contact"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved SEO metadata');

      await page.locator('[data-page-seo-desc="page-privacy"]').fill('Read how Ninas Eatery handles enquiry messages and website privacy with transparent data protection standards.');
      await page.locator('[data-action="save-page-seo"][data-page-id="page-privacy"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved SEO metadata');

      // Edit every starter section through the inline Section Editor
      const editSectionFields = async (sectionId: string, values: Record<string, string>) => {
        await page.locator(`[data-action="edit-section"][data-section-id="${sectionId}"]`).first().click();
        const ed = page.locator(`[data-section-editor="${sectionId}"]`);
        await expect(ed).toBeVisible();
        for (const [k, v] of Object.entries(values)) {
          await ed.locator(`[data-section-field="${k}"]`).fill(v);
        }
        await ed.locator('[data-action="save-section"]').click();
        await ed.locator('[data-action="close-section"]').click();
      };

      await editSectionFields('sec-home-hero', {
        'props.overline': 'SANDTON MALL · JOHANNESBURG',
        'props.headline': 'Specialty coffee and handcrafted sweet treats in the heart of Sandton',
        'props.subheadline': 'Drop in for single-origin espresso, warm morning bakes, and effortless lunch plates.',
        'props.primaryCta.label': 'Plan your visit'
      });
      await editSectionFields('sec-home-cta', {
        'props.headline': 'Join us for coffee today',
        'props.subheadline': 'Open daily inside Sandton Mall with walk-ins and group bookings welcome.',
        'props.primaryCta.label': 'Find us & book'
      });
      await editSectionFields('sec-contact-info', {
        'props.headline': 'Visit Ninas Eatery',
        'props.content': 'Find us on the Upper Level of Sandton Mall, open daily from 07:00 to 18:00. Email hello@ninaseatery.example.com for group tables.'
      });
      await editSectionFields('sec-privacy-body', {
        'props.content': 'Ninas Eatery uses contact details solely to answer table and catering enquiries and never sells guest information.'
      });

      // Update starter testimonial seed entry
      await page.locator('[data-entry-field="testimonial:testimonial-example:quote"]').fill('The flat white and almond croissants are unmatched in Sandton.');
      await page.locator('[data-entry-field="testimonial:testimonial-example:author"]').fill('Lerato D., Regular Guest');
      await page.locator('[data-action="save-seed-entry"][data-entry-key="testimonial:testimonial-example"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Saved entry');

      await expect(page.locator('[data-stage="build"]')).toHaveClass(/pj-done/);

      // --- Stage 6: Review & approve ---
      await page.locator('[data-stage="review"]').click();
      await expect(page.locator('[data-review-metric="validation"]')).toContainText('0 errors · 0 warnings');
      await expect(page.locator('[data-review-metric="placeholders"]')).toContainText('0');
      await page.locator('[data-review-field="approvedBy"]').fill('Nina M., Founder');
      await page.locator('[data-action="review-approve"]').click();
      await expect(page.locator('[data-lifecycle="approved"]')).toContainText('Approved by Nina M., Founder');
      await expect(page.locator('[data-progress="true"]')).toContainText('7 of 7');

      // --- Stage 7: Publish ---
      await page.locator('[data-stage="publish"]').click();
      await page.locator('[data-action="generate"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Approved site built');

      // Verify generated Astro output reflects the authored brand, routes, and design tokens with zero TODOs
      const navJson = JSON.parse(fs.readFileSync(path.join(tmpDir, 'site/src/data/navigation.json'), 'utf8'));
      expect(navJson.brandName).toBe('Ninas Eatery');
      expect(navJson.footer.copyrightNotice).toContain('©');
      expect(fs.existsSync(path.join(tmpDir, 'site/src/pages/menu.astro'))).toBe(true);

      const tokensCss = fs.readFileSync(path.join(tmpDir, 'site/src/styles/tokens.css'), 'utf8');
      expect(tokensCss).toContain('#14532d');
      expect(tokensCss).toContain('--color-bg-primary:');

      const homeAstro = fs.readFileSync(path.join(tmpDir, 'site/src/pages/index.astro'), 'utf8');
      expect(homeAstro).toContain('Specialty coffee and handcrafted sweet treats');
      expect(homeAstro).not.toContain('TODO:');
    } finally {
      await studio.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('proposes and accepts Structure sitemap and Build section copy via BYOK AI in Chromium', async ({ page }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-ai-stages-'));
    initializeSiteSpec({ name: 'Solstice Roastery', outDir: tmpDir });

    let nextReply = '{}';
    const fakeProvider: LlmProvider = {
      name: 'fake-e2e',
      async complete(_req: LlmRequest) {
        return { text: nextReply, usage: { inputTokens: 450, outputTokens: 180 }, model: 'fake-e2e-model' };
      }
    };

    const port = 4189;
    const server = startStudioServer({
      port,
      workspaceDir: tmpDir,
      outDir: path.join(tmpDir, 'site'),
      llmProvider: fakeProvider
    });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once('listening', () => resolve())));

    try {
      await page.goto(`http://127.0.0.1:${port}/?view=project`);
      await expect(page.locator('[data-stage="structure"]')).toBeVisible();

      // Open Structure stage, expand optional BYOK assistant bar, and configure session key
      await page.locator('[data-stage="structure"]').click();
      const structCard = page.locator('[data-section="structure-assistant"]');
      await expect(structCard).toBeVisible();
      await structCard.locator('[data-action="toggle-assistant"]').click();
      await structCard.locator('[data-field="apiKey"]').fill('sk-ant-playwright-session-key-12345');
      await structCard.locator('[data-action="save-key"]').click();
      await expect(structCard.locator('[data-usage="true"]')).toContainText('Key set for this session');

      // Propose sitemap & sections
      nextReply = JSON.stringify({
        iaRationale: 'Home highlights roasted beans; Subscriptions covers recurring deliveries before Contact.',
        pages: [
          {
            title: 'Coffee Subscriptions',
            path: '/subscriptions',
            purpose: 'Explain weekly and monthly single-origin bean deliveries.',
            rationale: 'Recurring home brewers want predictable delivery cadences.',
            inPrimaryNav: true,
            audienceIds: ['primary-audience'],
            goalIds: ['primary-conversion'],
            sectionTypes: ['feature-grid', 'faq-accordion']
          }
        ]
      });
      await structCard.locator('[data-field="structureGuidance"]').fill('Focus on subscriptions');
      await structCard.locator('[data-action="propose-structure"]').click();
      await expect(structCard.locator('[data-structure-ia-proposal]')).toBeVisible();
      await expect(structCard.locator('[data-structure-proposal]')).toContainText('Coffee Subscriptions');

      // Accept IA rationale & proposed page
      await structCard.locator('[data-action="accept-structure-rationale"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Information architecture rationale applied');
      await structCard.locator('[data-action="accept-structure-page"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Coffee Subscriptions');

      // Open Build stage, edit Home Hero, draft copy via BYOK AI, tweak headline, and apply
      await page.locator('[data-stage="build"]').click();
      await page.locator('[data-action="edit-section"][data-section-id="sec-home-hero"]').first().click();
      const buildAi = page.locator('[data-section="build-assistant"]');
      await expect(buildAi).toBeVisible();

      nextReply = JSON.stringify({
        rationale: 'Speaks directly to specialty home brewers.',
        fields: {
          'props.overline': 'SMALL-BATCH ROASTERY',
          'props.headline': 'Freshly roasted single-origin beans delivered weekly'
        }
      });
      await buildAi.locator('[data-field="buildGuidance"]').fill('Keep copy crisp');
      await buildAi.locator('[data-action="propose-build-copy"]').click();
      await expect(buildAi.locator('[data-build-proposal]')).toBeVisible();
      await buildAi.locator('[data-build-proposed-value="props.headline"]').fill('Single-origin coffee roasted to order every week');
      await buildAi.locator('[data-action="accept-build-copy"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Proposed copy applied');

      // Verify persisted sitespec.yaml reflects both accepted AI proposals cleanly
      const saved = YAML.parse(fs.readFileSync(path.join(tmpDir, 'sitespec.yaml'), 'utf8'));
      expect(saved.research.iaRationale).toContain('Subscriptions covers recurring deliveries');
      const subPage = saved.pages.find((p: any) => p.path === '/subscriptions');
      expect(subPage).toBeTruthy();
      expect(subPage.sections.map((s: any) => s.componentType)).toEqual(['page-header', 'feature-grid', 'faq-accordion']);
      const hero = saved.pages[0].sections.find((s: any) => s.id === 'sec-home-hero');
      expect(hero.props.overline).toBe('SMALL-BATCH ROASTERY');
      expect(hero.props.headline).toBe('Single-origin coffee roasted to order every week');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('lets creators configure a LocalWP-style Sites folder and pick a custom project destination in Chromium (047)', async ({ page }) => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-sitesdir-'));
    const defaultRoot = path.join(tmpRoot, 'DefaultSites');
    const customRoot = path.join(tmpRoot, 'ClientProjects');
    const oneOffRoot = path.join(tmpRoot, 'OneOffClient');
    fs.mkdirSync(customRoot, { recursive: true });
    fs.mkdirSync(oneOffRoot, { recursive: true });
    const configFile = path.join(tmpRoot, 'config.json');
    const initialProj = path.join(defaultRoot, 'starter-co');
    initializeSiteSpec({ name: 'Starter Co', outDir: initialProj });

    let nextPickedFolder: string | null = customRoot;
    const port = 4190;
    const server = startStudioServer({
      port,
      workspaceDir: initialProj,
      sitesDir: defaultRoot,
      configFile,
      pickFolder: async () => nextPickedFolder
    });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once('listening', () => resolve())));

    try {
      await page.goto(`http://127.0.0.1:${port}`);
      await expect(page.locator('#ws-name')).toHaveText('Starter Co');

      // 1. Open Sites Folder Settings from Dev Tools and use the native "Choose…" folder picker button
      await page.locator('#btn-dev-tools').click();
      await page.locator('#btn-dev-sites-settings').click();
      await expect(page.locator('#sites-settings-modal')).toBeVisible();
      nextPickedFolder = customRoot;
      await page.locator('#btn-browse-sites-dir').click();
      await expect(page.locator('#settings-sites-dir')).toHaveValue(customRoot);
      await page.locator('#btn-save-sites-dir').click();
      await expect(page.locator('#sites-settings-modal')).not.toBeVisible();

      // 2. Open New Project modal from Start Screen: pre-filled with customRoot, and "Choose…" lets user pick a one-off folder
      await page.locator('[data-action="open-new-project-modal"]').click();
      await expect(page.locator('#new-project-modal')).toBeVisible();
      await expect(page.locator('#new-project-location')).toHaveValue(customRoot);
      await page.locator('#new-project-name').fill('Cedar Roasters');
      await expect(page.locator('#new-project-path-preview')).toContainText(path.join(customRoot, 'cedar-roasters'));

      nextPickedFolder = oneOffRoot;
      await page.locator('#btn-browse-new-project-location').click();
      await expect(page.locator('#new-project-location')).toHaveValue(oneOffRoot);
      await expect(page.locator('#new-project-path-preview')).toContainText(path.join(oneOffRoot, 'cedar-roasters'));
      await page.locator('#btn-confirm-new-project').click();

      // 3. Project is created at the picked destination and default Sites folder remains customRoot in config
      await expect(page.locator('#ws-name')).toHaveText('Cedar Roasters');
      expect(fs.existsSync(path.join(oneOffRoot, 'cedar-roasters', 'sitespec.yaml'))).toBe(true);
      const savedCfg = JSON.parse(fs.readFileSync(configFile, 'utf8'));
      expect(savedCfg.sitesDir).toBe(customRoot);
      expect(savedCfg.recentProjects).toContain(path.join(oneOffRoot, 'cedar-roasters'));
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  test('verifies sticky sidebar, start-screen exit, typography hierarchy, accessible viewport icons, spin feedback, and bottom padding', async ({ page }) => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-uxpolish-'));
    const projDir = path.join(tmpRoot, 'nordic-bake');
    initializeSiteSpec({ name: 'Nordic Bake', outDir: projDir });

    const port = 4191;
    const server = startStudioServer({
      port,
      workspaceDir: projDir,
      sitesDir: tmpRoot,
      configFile: path.join(tmpRoot, 'config.json')
    });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once('listening', () => resolve())));

    try {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`http://127.0.0.1:${port}/?view=project`);
      await expect(page.locator('.pj-rail')).toBeVisible();

      // 1. Sticky sidebar remains in view when #tab-project scrolls down
      const railPosBefore = await page.locator('.pj-rail').evaluate((el) => ({
        position: getComputedStyle(el).position,
        top: el.getBoundingClientRect().top
      }));
      expect(railPosBefore.position).toBe('sticky');

      await page.locator('#tab-project').evaluate((el) => { el.scrollTop = 600; });
      const railAfterScroll = await page.locator('.pj-rail').evaluate((el) => el.getBoundingClientRect().top);
      expect(railAfterScroll).toBeGreaterThanOrEqual(80);
      expect(railAfterScroll).toBeLessThan(240);

      // 1b. Stage-aware Next step card updates as you jump across stages + sidebar shortcut jumps back
      await expect(page.locator('.pj-next .pj-next-label')).toContainText('Brief');
      await expect(page.locator('.pj-next .pj-next-message')).toContainText('audiences');

      await page.locator('[data-stage="research"]').click();
      await expect(page.locator('.pj-next .pj-next-label')).toContainText('Research');
      await expect(page.locator('.pj-next .pj-next-message')).not.toContainText('audiences');
      await expect(page.locator('[data-action="rail-jump-next"]')).toContainText('Next open: Brief');

      await page.locator('[data-stage="design"]').click();
      await expect(page.locator('.pj-next[data-kind="stage-done"]')).toBeVisible();
      await expect(page.locator('.pj-next .pj-next-label')).toContainText('Design checks pass');
      await page.locator('[data-action="jump-next-stage"]').click();
      await expect(page.locator('.pj-next .pj-next-label')).toContainText('Brief');

      // 2. Section headings & field labels are large and bold, with generous bottom padding
      const metrics = await page.evaluate(() => {
        const cardH3 = document.querySelector('.pj-card h3');
        const label = document.querySelector('.pj-field-label');
        const shell = document.querySelector('.pj-shell');
        return {
          h3Size: cardH3 ? parseFloat(getComputedStyle(cardH3).fontSize) : 0,
          h3Weight: cardH3 ? Number(getComputedStyle(cardH3).fontWeight) : 0,
          labelSize: label ? parseFloat(getComputedStyle(label).fontSize) : 0,
          labelWeight: label ? Number(getComputedStyle(label).fontWeight) : 0,
          shellPadBottom: shell ? parseFloat(getComputedStyle(shell).paddingBottom) : 0
        };
      });
      expect(metrics.h3Size).toBeGreaterThanOrEqual(22);
      expect(metrics.h3Weight).toBeGreaterThanOrEqual(700);
      expect(metrics.labelSize).toBeGreaterThanOrEqual(16);
      expect(metrics.labelWeight).toBeGreaterThanOrEqual(700);
      expect(metrics.shellPadBottom).toBeGreaterThanOrEqual(64);

      // 3. Exit to default start screen and return cleanly to active project
      await page.locator('[data-action="exit-to-start"]').click();
      await expect(page.locator('.pj-create h2')).toHaveText('Start a new project');
      await expect(page.locator('[data-action="resume-project"]')).toContainText('Nordic Bake');
      await page.locator('[data-action="resume-project"]').click();
      await expect(page.locator('.pj-rail')).toBeVisible();

      // 4. Live Hub & Preview: accessible Desktop/Tablet/Mobile icons, centered Propose Refinement bar, and refresh spin
      await page.locator('.tab-btn[data-tab="preview"]').click();
      const group = page.locator('.viewport-controls[role="group"]');
      await expect(group).toBeVisible();
      const desktopBtn = group.locator('[data-viewport="desktop"]');
      const tabletBtn = group.locator('[data-viewport="tablet"]');
      const mobileBtn = group.locator('[data-viewport="mobile"]');
      await expect(desktopBtn).toHaveAttribute('aria-pressed', 'true');
      await expect(tabletBtn).toHaveAttribute('aria-pressed', 'false');
      await expect(mobileBtn).toHaveAttribute('aria-pressed', 'false');
      await expect(tabletBtn.locator('svg')).toHaveAttribute('aria-hidden', 'true');

      await tabletBtn.click();
      await expect(tabletBtn).toHaveAttribute('aria-pressed', 'true');
      await expect(desktopBtn).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator('#preview-wrapper')).toHaveCSS('max-width', '768px');

      await mobileBtn.click();
      await expect(mobileBtn).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#preview-wrapper')).toHaveCSS('max-width', '375px');

      // Design-system tooltip portal appears on hover and no interactive element uses native title=""
      const nativeTitleCount = await page.evaluate(() => document.querySelectorAll('button[title], a[title], div[title]').length);
      expect(nativeTitleCount).toBe(0);
      await tabletBtn.hover();
      await expect(page.locator('#studio-tooltip')).toHaveClass(/visible/);
      await expect(page.locator('#studio-tooltip')).toHaveText('Tablet viewport (768px)');

      // Propose Refinement bar is centered and constrained (not full 1280px browser width)
      const refineBox = await page.locator('.refine-bar-inner').boundingBox();
      expect(refineBox).toBeTruthy();
      expect(refineBox!.width).toBeLessThanOrEqual(785);
      expect(refineBox!.x).toBeGreaterThan(150);

      // Clicking Refresh triggers spin animation + aria-busy
      await page.locator('#btn-refresh-preview').click();
      await expect(page.locator('#btn-refresh-preview')).toHaveClass(/is-spinning/);
      await expect(page.locator('#btn-refresh-preview')).toHaveAttribute('aria-busy', 'true');
      await expect(page.locator('#btn-refresh-preview')).not.toHaveClass(/is-spinning/, { timeout: 3000 });

      // 5. CMS Sync & Release screens have generous bottom padding and spin feedback on action buttons
      await page.locator('.tab-btn[data-tab="deploy"]').click();
      const deployPadBottom = await page.locator('#tab-deploy').evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom));
      expect(deployPadBottom).toBeGreaterThanOrEqual(64);
      await page.locator('#btn-preflight-audit').click();
      await expect(page.locator('#btn-preflight-audit')).toHaveClass(/is-spinning/);
      await expect(page.locator('#btn-preflight-audit')).not.toHaveClass(/is-spinning/, { timeout: 5000 });
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  test('resets an in-progress project back to Stage 1 (Brief) via design-system confirmation dialog', async ({ page }) => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-reset-'));
    const projDir = path.join(tmpRoot, 'harbor-roasters');
    initializeSiteSpec({ name: 'Harbor Roasters', outDir: projDir });

    // Seed a saved research note file so we verify reset cleans .sitespec/notes too
    const notesDir = path.join(projDir, '.sitespec', 'notes');
    fs.mkdirSync(notesDir, { recursive: true });
    fs.writeFileSync(path.join(notesDir, 'src-old.txt'), 'Old interview transcript', 'utf8');

    const port = 4192;
    const server = startStudioServer({
      port,
      workspaceDir: projDir,
      sitesDir: tmpRoot,
      configFile: path.join(tmpRoot, 'config.json')
    });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once('listening', () => resolve())));

    try {
      await page.goto(`http://127.0.0.1:${port}/?view=project`);
      await expect(page.locator('.pj-header h2')).toHaveText('Harbor Roasters');

      // Make a real Brief edit, test Clear vs Delete on Audience card, and jump to Stage 5 (Build)
      await page.locator('[data-brief-field="tagline"]').fill('Small-batch coastal coffee');
      await page.locator('[data-action="save-brief-profile"]').click();
      await expect(page.locator('.pj-notice')).toContainText('Brief profile saved');

      const firstAud = page.locator('[data-audience-id]').first();
      await firstAud.locator('[data-audience-name]').fill('Home brewers');
      await firstAud.locator('[data-audience-needs]').fill('Fresh beans, fast delivery');
      await expect(firstAud.locator('[data-action="remove-audience"]')).toHaveText('Delete');
      await firstAud.locator('[data-action="clear-audience"]').click();
      await expect(firstAud.locator('[data-audience-name]')).toHaveValue('');
      await expect(firstAud.locator('[data-audience-needs]')).toHaveValue('');
      await expect(firstAud).toBeVisible();

      await page.locator('[data-stage="build"]').click();
      await expect(page.locator('.pj-stage.pj-selected')).toHaveAttribute('data-stage', 'build');

      // 1. Clicking Reset opens our design-system alertdialog; cancelling preserves our edit
      await page.locator('[data-action="reset-project"]').click();
      const confirmModal = page.locator('#studio-confirm-modal');
      await expect(confirmModal).toBeVisible();
      await expect(page.locator('#studio-confirm-title')).toHaveText('Reset all 7 stages?');
      await page.locator('#btn-studio-confirm-cancel').click();
      await expect(confirmModal).not.toBeVisible();
      expect(fs.readFileSync(path.join(projDir, 'sitespec.yaml'), 'utf8')).toContain('Small-batch coastal coffee');

      // 2. Confirming resets sitespec.yaml back to Stage 1 (Brief), preserves site name, and clears old notes
      await page.locator('[data-action="reset-project"]').click();
      await expect(confirmModal).toBeVisible();
      await page.locator('#btn-studio-confirm-ok').click();
      await expect(confirmModal).not.toBeVisible();

      await expect(page.locator('.pj-stage.pj-selected')).toHaveAttribute('data-stage', 'brief');
      await expect(page.locator('.pj-header h2')).toHaveText('Harbor Roasters');
      await expect(page.locator('.pj-notice')).toContainText('Reset "Harbor Roasters" back to Stage 1 (Brief).');
      const resetSpec = YAML.parse(fs.readFileSync(path.join(projDir, 'sitespec.yaml'), 'utf8'));
      expect(resetSpec.site.name).toBe('Harbor Roasters');
      expect(resetSpec.site.tagline).toContain('TODO');
      expect(fs.existsSync(notesDir)).toBe(false);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  test('defaults to the Start a new project screen with clickable Recent projects underneath', async ({ page }) => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sitespec-pw-startscreen-'));
    const alphaDir = path.join(tmpRoot, 'alpha-roasters');
    const betaDir = path.join(tmpRoot, 'beta-studio');
    initializeSiteSpec({ name: 'Alpha Roasters', outDir: alphaDir });
    initializeSiteSpec({ name: 'Beta Studio', outDir: betaDir });

    const port = 4193;
    const server = startStudioServer({
      port,
      workspaceDir: alphaDir,
      sitesDir: tmpRoot,
      configFile: path.join(tmpRoot, 'config.json')
    });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once('listening', () => resolve())));

    try {
      // 1. Default landing URL "/" always lands on calm Start Screen (workspace tabs hidden) + Recent projects underneath
      await page.goto(`http://127.0.0.1:${port}`);
      await expect(page.locator('body')).toHaveClass(/on-start-screen/);
      await expect(page.locator('.header-tabs')).toBeHidden();
      await expect(page.locator('[data-section="start-create"] h2')).toHaveText('Start a new project');
      const recentSection = page.locator('[data-section="recent-projects"]');
      await expect(recentSection).toBeVisible();
      await expect(recentSection.locator('[data-action="open-recent-project"]')).toHaveCount(2);
      await expect(recentSection.locator('[data-action="open-recent-project"]', { hasText: 'Alpha Roasters' })).toBeVisible();
      await expect(recentSection.locator('[data-action="open-recent-project"]', { hasText: 'Beta Studio' })).toBeVisible();

      // 2. Clicking a recent project opens it directly in the 7-stage workflow, revealing merged header tabs, collapsible stage checks, and human card titles
      await recentSection.locator('[data-action="open-recent-project"]', { hasText: 'Beta Studio' }).click();
      await expect(page.locator('.pj-header h2')).toHaveText('Beta Studio');
      await expect(page.locator('#ws-name')).toHaveText('Beta Studio');
      await expect(page.locator('body')).not.toHaveClass(/on-start-screen/);
      await expect(page.locator('.header-tabs')).toBeVisible();
      await expect(page.locator('.pj-checks')).toHaveCount(0);
      await page.locator('[data-action="toggle-stage-checks"]').click();
      await expect(page.locator('.pj-checks')).toBeVisible();
      await expect(page.locator('[data-audience-id] strong').first()).toHaveText('Audience #1');
      await expect(page.locator('[data-audience-id] .pj-id-chip').first()).toBeVisible();

      // 3. Clicking the top-left SiteSpec logo returns cleanly to the Start Screen
      await page.locator('header .logo').click();
      await expect(page.locator('[data-section="start-create"] h2')).toHaveText('Start a new project');
      await expect(page.locator('[data-section="recent-projects"]')).toBeVisible();

      // 4. Reloading "/" defaults back to the Start Screen
      await page.reload();
      await expect(page.locator('[data-section="start-create"] h2')).toHaveText('Start a new project');

      // 5. Creating a new project right from the Start Screen creates it in Sites Root and opens Stage 1
      await page.locator('[data-section="start-create"] [data-field="name"]').fill('Gamma Kitchen');
      await page.locator('[data-section="start-create"] [data-action="create"]').click();
      await expect(page.locator('.pj-header h2')).toHaveText('Gamma Kitchen');
      expect(fs.existsSync(path.join(tmpRoot, 'gamma-kitchen', 'sitespec.yaml'))).toBe(true);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
