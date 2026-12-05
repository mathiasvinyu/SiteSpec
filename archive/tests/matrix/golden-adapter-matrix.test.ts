import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createDefaultRegistry } from '@sitespec/cli-commands';
import { CompatibilityEngine } from '@sitespec/adapter-validation';
import type { SiteSpecV1 } from '@sitespec/core';

describe('Golden SiteSpec Cross-Adapter Matrix Verification', () => {
  const goldenSpecPath = path.resolve(__dirname, '../../fixtures/golden-sitespec/apex-global.sitespec.json');
  const specContent = JSON.parse(readFileSync(goldenSpecPath, 'utf8')) as SiteSpecV1;
  const registry = createDefaultRegistry();
  const engine = new CompatibilityEngine(registry);

  const frontends = ['astro', 'nextjs'];
  const cmsList = ['wordpress', 'sanity', 'payload'];
  const deployments = ['cloudflare', 'vercel', 'netlify'];

  frontends.forEach((feId) => {
    cmsList.forEach((cmsId) => {
      deployments.forEach((depId) => {
        it(`validates matrix permutation: [Frontend: ${feId}] × [CMS: ${cmsId}] × [Deploy: ${depId}]`, async () => {
          // 1. Compatibility inspection
          const report = await engine.inspect(specContent, {
            frontendId: feId,
            cmsId,
            deploymentId: depId
          });
          expect(report.isCompatible).toBe(true);

          // 2. Frontend generation execution
          const feAdapter = registry.getFrontend(feId)!;
          const feResult = await feAdapter.generate(specContent, { outDir: `./tmp/${feId}` });
          expect(feResult.buildReady).toBe(true);
          expect(feResult.routesGenerated.length).toBeGreaterThanOrEqual(2);

          // 3. CMS generation execution
          const cmsAdapter = registry.getCMS(cmsId)!;
          const cmsResult = await cmsAdapter.generate(specContent, { outDir: `./tmp/${cmsId}` });
          expect(cmsResult.collectionsEmitted.length).toBeGreaterThanOrEqual(1);

          // 4. Deployment packaging & deployment execution
          const depAdapter = registry.getDeployment(depId)!;
          const pkg = await depAdapter.package({ projectPath: `./tmp/${feId}`, outDir: `./tmp/pkg-${depId}` });
          expect(pkg.packagePath).toBeDefined();

          const depResult = await depAdapter.deploy({
            packagePath: pkg.packagePath,
            environment: { name: 'production' }
          });
          expect(depResult.status).toBe('success');
          expect(depResult.provider).toBe(depId);
        });
      });
    });
  });
});

