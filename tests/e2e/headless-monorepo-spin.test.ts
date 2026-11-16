import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { spinHeadlessWorkspace } from '../../src/cli/spin-orchestrator.js';
import { generateSiteSpecFromDiscovery } from '../../src/studio/discovery-engine.js';

describe('Unified Headless Monorepo Orchestration', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-spin-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('spins a complete dual-app monorepo when cms="payload"', async () => {
    const spec = generateSiteSpecFromDiscovery({
      businessName: 'Telemetry Cloud Systems',
      archetype: 'saas'
    });

    const result = await spinHeadlessWorkspace(spec, {
      outDir: tempDir,
      cms: 'payload',
      projectName: 'telemetry-cloud-site',
      clean: true
    });

    expect(result.success).toBe(true);
    expect(result.isMonorepo).toBe(true);
    expect(result.appsEmitted).toEqual(['web', 'cms']);

    // 1. Verify Root Monorepo Files
    expect(fs.existsSync(path.join(tempDir, 'sitespec.yaml'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'pnpm-workspace.yaml'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, '.gitignore'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'README.md'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'AGENTS.md'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'CLAUDE.md'))).toBe(true);

    const agentDoc = fs.readFileSync(path.join(tempDir, 'AGENTS.md'), 'utf8');
    expect(agentDoc).toContain('The Specification Is The Single Source Of Truth');

    const rootPkg = JSON.parse(fs.readFileSync(path.join(tempDir, 'package.json'), 'utf8'));
    expect(rootPkg.private).toBe(true);
    expect(rootPkg.scripts.dev).toBe('pnpm -r --parallel --no-bail dev');
    expect(rootPkg.scripts['dev:web']).toBe('pnpm --filter "./apps/web" dev');
    expect(rootPkg.scripts['dev:cms']).toBe('pnpm --filter "./apps/cms" dev');

    const workspaceYaml = fs.readFileSync(path.join(tempDir, 'pnpm-workspace.yaml'), 'utf8');
    expect(workspaceYaml).toContain("apps/*");

    // 2. Verify apps/web (Astro Frontend)
    const webDir = path.join(tempDir, 'apps/web');
    expect(fs.existsSync(path.join(webDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(webDir, 'astro.config.mjs'))).toBe(true);
    expect(fs.existsSync(path.join(webDir, 'src/pages/index.astro'))).toBe(true);
    expect(fs.existsSync(path.join(webDir, 'src/lib/payload-client.ts'))).toBe(true);

    // Verify apps/web/.env
    const webEnv = fs.readFileSync(path.join(webDir, '.env'), 'utf8');
    expect(webEnv).toContain('PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000');

    // 3. Verify apps/cms (Payload Backend)
    const cmsDir = path.join(tempDir, 'apps/cms');
    expect(fs.existsSync(path.join(cmsDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(cmsDir, 'payload.config.ts'))).toBe(true);
    expect(fs.existsSync(path.join(cmsDir, 'src/collections/Users.ts'))).toBe(true);
    expect(fs.existsSync(path.join(cmsDir, 'src/seed.ts'))).toBe(true);

    // Verify apps/cms/.env
    const cmsEnv = fs.readFileSync(path.join(cmsDir, '.env'), 'utf8');
    expect(cmsEnv).toContain('FRONTEND_URL=http://localhost:4321');
    expect(cmsEnv).toContain('DATABASE_URI=file:./payload.db');
  });

  it('spins a flat static website without apps/ nesting when cms="none"', async () => {
    const spec = generateSiteSpecFromDiscovery({
      businessName: 'Simple Static Practice',
      archetype: 'professional-services'
    });

    const result = await spinHeadlessWorkspace(spec, {
      outDir: tempDir,
      cms: 'none',
      projectName: 'simple-static-site',
      clean: true
    });

    expect(result.success).toBe(true);
    expect(result.isMonorepo).toBe(false);
    expect(result.appsEmitted).toEqual(['web']);

    // Should NOT have apps/ directory
    expect(fs.existsSync(path.join(tempDir, 'apps'))).toBe(false);

    // Should have flat files directly at outDir
    expect(fs.existsSync(path.join(tempDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'astro.config.mjs'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'src/pages/index.astro'))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, 'sitespec.yaml'))).toBe(true);
  });
});
