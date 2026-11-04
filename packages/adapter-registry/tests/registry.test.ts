import { describe, it, expect, beforeEach } from 'vitest';
import { AdapterRegistry } from '../src/index.js';
import type { FrontendAdapter, CMSAdapter, DeploymentAdapter } from '@sitespec/adapter-framework';

describe('AdapterRegistry', () => {
  let registry: AdapterRegistry;

  const mockAstro: FrontendAdapter = {
    id: 'astro',
    name: 'Astro Adapter',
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

  const mockWordPress: CMSAdapter = {
    id: 'wordpress',
    name: 'WordPress Adapter',
    version: '1.0.0',
    category: 'cms',
    capabilities: {
      contentModeling: true,
      taxonomies: true,
      relationships: true,
      globals: false,
      mediaHandling: true,
      draftContent: true,
      webhooks: false,
      graphql: true,
      restApi: true
    },
    validate: async () => ({ valid: true, diagnostics: [] }),
    generate: async () => ({
      adapterId: 'wordpress',
      outDir: './out',
      filesEmitted: [],
      schemasEmitted: [],
      collectionsEmitted: [],
      diagnostics: []
    })
  };

  beforeEach(() => {
    registry = new AdapterRegistry();
  });

  it('registers and retrieves adapters by id and category', () => {
    registry.register(mockAstro);
    registry.register(mockWordPress);

    expect(registry.has('astro')).toBe(true);
    expect(registry.get('astro')?.name).toBe('Astro Adapter');
    expect(registry.getFrontend('astro')).toBeDefined();
    expect(registry.getCMS('astro')).toBeUndefined();
    expect(registry.getCMS('wordpress')?.id).toBe('wordpress');
  });

  it('filters adapters by capability', () => {
    registry.register(mockAstro);
    registry.register(mockWordPress);

    const ssrAdapters = registry.list({ capability: 'ssr' });
    expect(ssrAdapters.length).toBe(1);
    expect(ssrAdapters[0].id).toBe('astro');

    const graphqlAdapters = registry.list({ capability: 'graphql' });
    expect(graphqlAdapters.length).toBe(1);
    expect(graphqlAdapters[0].id).toBe('wordpress');
  });
});

