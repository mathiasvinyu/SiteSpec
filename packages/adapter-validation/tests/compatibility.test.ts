import { describe, it, expect, beforeEach } from 'vitest';
import { AdapterRegistry } from '@sitespec/adapter-registry';
import { ContractValidator, CompatibilityEngine } from '../src/index.js';
import type { FrontendAdapter, DeploymentAdapter } from '@sitespec/adapter-framework';
import type { SiteSpecV1 } from '@sitespec/core';

describe('Adapter Validation & Compatibility', () => {
  let registry: AdapterRegistry;

  const validAstro: FrontendAdapter = {
    id: 'astro',
    name: 'Astro',
    version: '1.0.0',
    category: 'frontend',
    capabilities: {
      staticGeneration: true,
      ssr: true,
      isr: false,
      apiRoutes: false,
      imageOptimization: true,
      clientHydration: true,
      customRouting: true,
      designTokenMapping: true
    },
    validate: async () => ({ valid: true, diagnostics: [] }),
    generate: async () => ({
      adapterId: 'astro',
      outDir: './out',
      filesEmitted: [],
      routesGenerated: [],
      designTokensEmitted: true,
      diagnostics: [],
      buildReady: true
    })
  };

  const staticOnlyDeploy: DeploymentAdapter = {
    id: 'static-host',
    name: 'Static Host',
    version: '1.0.0',
    category: 'deployment',
    capabilities: {
      staticHosting: true,
      serverlessFunctions: false,
      edgeFunctions: false,
      previewDeployments: false,
      envVarManagement: false,
      customDomains: true,
      zeroConfigFrameworks: []
    },
    validate: async () => ({ valid: true, diagnostics: [] }),
    package: async () => ({ packagePath: './pkg', manifest: {} }),
    deploy: async () => ({
      deploymentId: 'dep-1',
      provider: 'static-host',
      status: 'success',
      deployedAt: new Date().toISOString(),
      diagnostics: []
    })
  };

  beforeEach(() => {
    registry = new AdapterRegistry();
  });

  it('validates contract compliance using ContractValidator', () => {
    const validRes = ContractValidator.validate(validAstro);
    expect(validRes.valid).toBe(true);
    expect(validRes.errors).toEqual([]);

    const brokenAdapter = { id: 'broken' };
    const invalidRes = ContractValidator.validate(brokenAdapter);
    expect(invalidRes.valid).toBe(false);
    expect(invalidRes.errors.length).toBeGreaterThan(0);
  });

  it('detects SSR vs static-only deployment incompatibilities', async () => {
    registry.register(validAstro);
    registry.register(staticOnlyDeploy);

    const mockSpec = {
      specVersion: '1.0.0',
      site: {
        id: 'test-site',
        title: 'Test Site',
        designSystem: {
          tokens: {
            colors: {}
          }
        }
      }
    } as unknown as SiteSpecV1;

    const engine = new CompatibilityEngine(registry);
    const report = await engine.inspect(mockSpec, {
      frontendId: 'astro',
      deploymentId: 'static-host'
    });

    expect(report.isCompatible).toBe(false);
    expect(report.errors.some((e) => e.code === 'ERR_DEPLOYMENT_SSR_UNSUPPORTED')).toBe(true);
  });
});

